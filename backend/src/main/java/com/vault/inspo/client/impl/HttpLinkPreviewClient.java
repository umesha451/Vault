package com.vault.inspo.client.impl;

import com.vault.common.config.VaultProperties;
import com.vault.inspo.client.LinkPreview;
import com.vault.inspo.client.LinkPreviewClient;
import com.vault.inspo.client.PublicAddressPolicy;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.springframework.stereotype.Component;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Locale;
import java.util.Optional;
import java.util.concurrent.Callable;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ForkJoinTask;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/**
 * Fetches a page's title and site name for a link preview.
 *
 * <p>
 * Privacy and safety: only the page's {@code <head>} metadata is read (og:title,
 * twitter:title or {@code <title>}, and og:site_name); nothing from Vault is sent. Only
 * http(s) URLs whose host resolves to public addresses are fetched, and every redirect is
 * checked the same way ({@link PublicAddressPolicy}). The whole fetch, redirects
 * included, is limited by {@code vault.link-preview.timeout}, and at most
 * {@code vault.link-preview.max-bytes} are read. Any failure gives the fallback: the URL
 * as the title and its host as the site name.
 *
 * <p>
 * Each step that can fail runs as a {@link CompletableFuture}, so failures are values
 * handled once in {@link #fetch} rather than caught. Known limit: the host is resolved
 * once for the check and again by the HTTP client, so a DNS answer that changes in
 * between (DNS rebinding) is not caught.
 */
@Slf4j
@Component
public class HttpLinkPreviewClient implements LinkPreviewClient {

	private static final String USER_AGENT = "VaultLinkPreview/1.0";

	private static final int MAX_TITLE_LENGTH = 300;

	private static final int MAX_SITE_NAME_LENGTH = 200;

	private static final Pattern HOST = Pattern.compile("^https?://(?:[^/?#@]*@)?([^/:?#]+)", Pattern.CASE_INSENSITIVE);

	private static final Pattern CHARSET = Pattern.compile("charset=\"?([\\w.:-]+)", Pattern.CASE_INSENSITIVE);

	private final PublicAddressPolicy publicAddressPolicy;

	private final VaultProperties.LinkPreview settings;

	private final ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor();

	private final HttpClient httpClient;

	public HttpLinkPreviewClient(PublicAddressPolicy publicAddressPolicy, VaultProperties vaultProperties) {
		this.publicAddressPolicy = publicAddressPolicy;
		this.settings = vaultProperties.linkPreview();
		this.httpClient = HttpClient.newBuilder()
			.version(HttpClient.Version.HTTP_1_1)
			.followRedirects(HttpClient.Redirect.NEVER)
			.connectTimeout(settings.timeout())
			.executor(executor)
			.build();
	}

	@Override
	public LinkPreview fetch(String url) {
		return attempt(() -> new URI(url)).thenCompose(uri -> fetchPage(uri, settings.maxRedirects()))
			.orTimeout(settings.timeout().toMillis(), TimeUnit.MILLISECONDS)
			.handle((preview, error) -> {
				if (preview != null) {
					return preview;
				}
				log.info("fetch: no preview for host {}, using the URL ({})", hostOf(url).orElse("?"),
						error.getClass().getSimpleName());
				return fallback(url);
			})
			.join();
	}

	@PreDestroy
	public void close() {
		httpClient.close();
		executor.shutdown();
	}

	private CompletableFuture<LinkPreview> fetchPage(URI uri, int redirectsLeft) {
		return attempt(() -> checkAllowed(uri))
			.thenCompose(allowed -> httpClient.sendAsync(request(allowed), HttpResponse.BodyHandlers.ofInputStream()))
			.thenCompose(response -> readResponse(uri, response, redirectsLeft));
	}

	private CompletableFuture<LinkPreview> readResponse(URI uri, HttpResponse<InputStream> response,
			int redirectsLeft) {
		int status = response.statusCode();
		if (status >= 300 && status < 400) {
			Optional<String> location = response.headers().firstValue("Location");
			return attempt(() -> closeBody(response)).thenCompose(closed -> {
				if (location.isEmpty() || redirectsLeft == 0) {
					return CompletableFuture.failedFuture(new IOException("Redirect not followed"));
				}
				return attempt(() -> uri.resolve(location.get()))
					.thenCompose(next -> fetchPage(next, redirectsLeft - 1));
			});
		}
		String contentType = response.headers().firstValue("Content-Type").orElse("");
		if (status < 200 || status >= 300 || !contentType.toLowerCase(Locale.ROOT).contains("text/html")) {
			return attempt(() -> closeBody(response))
				.thenCompose(closed -> CompletableFuture.failedFuture(new IOException("Not an HTML page")));
		}
		return attempt(() -> parse(uri, response, contentType));
	}

	private URI checkAllowed(URI uri) throws IOException {
		String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
		if (!scheme.equals("http") && !scheme.equals("https") || uri.getHost() == null) {
			throw new IOException("Only http(s) URLs with a host are fetched");
		}
		if (!settings.allowPrivateHosts()) {
			for (InetAddress address : InetAddress.getAllByName(uri.getHost())) {
				if (!publicAddressPolicy.isPublic(address)) {
					throw new IOException("Host does not resolve to a public address");
				}
			}
		}
		return uri;
	}

	private HttpRequest request(URI uri) {
		return HttpRequest.newBuilder(uri)
			.timeout(settings.timeout())
			.header("User-Agent", USER_AGENT)
			.header("Accept", "text/html")
			.GET()
			.build();
	}

	private LinkPreview parse(URI uri, HttpResponse<InputStream> response, String contentType) throws IOException {
		byte[] head;
		try (InputStream body = response.body()) {
			head = body.readNBytes(settings.maxBytes());
		}
		Matcher charset = CHARSET.matcher(contentType);
		Document document = Jsoup.parse(new ByteArrayInputStream(head), charset.find() ? charset.group(1) : null,
				uri.toString());
		String title = firstNonBlank(document.select("meta[property=og:title]").attr("content"),
				document.select("meta[name=twitter:title]").attr("content"), document.title())
			.orElseThrow(() -> new IOException("Page has no title"));
		String siteName = firstNonBlank(document.select("meta[property=og:site_name]").attr("content"))
			.or(() -> hostOf(uri.toString()))
			.orElse(uri.getHost());
		return new LinkPreview(clip(title, MAX_TITLE_LENGTH), clip(siteName, MAX_SITE_NAME_LENGTH), false);
	}

	private boolean closeBody(HttpResponse<InputStream> response) throws IOException {
		response.body().close();
		return true;
	}

	private LinkPreview fallback(String url) {
		return new LinkPreview(clip(url, MAX_TITLE_LENGTH), clip(hostOf(url).orElse(url), MAX_SITE_NAME_LENGTH), true);
	}

	/** Runs a step that may throw on a virtual thread; a failure completes the future. */
	private <T> CompletableFuture<T> attempt(Callable<T> step) {
		return CompletableFuture.supplyAsync(ForkJoinTask.adapt(step)::invoke, executor);
	}

	private static Optional<String> hostOf(String url) {
		Matcher matcher = HOST.matcher(url);
		return matcher.find() ? Optional.of(matcher.group(1).toLowerCase(Locale.ROOT).replaceFirst("^www\\.", ""))
				: Optional.empty();
	}

	private static Optional<String> firstNonBlank(String... values) {
		return Stream.of(values)
			.map(value -> value.replaceAll("\\s+", " ").strip())
			.filter(v -> !v.isEmpty())
			.findFirst();
	}

	private static String clip(String value, int maxLength) {
		return value.length() <= maxLength ? value : value.substring(0, maxLength - 1).strip() + "…";
	}

}
