package com.vault.inspo.client;

import com.vault.common.config.VaultProperties;
import com.vault.inspo.client.impl.HttpLinkPreviewClient;
import com.vault.support.TestWebServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("HttpLinkPreviewClient")
class HttpLinkPreviewClientTest {

	private static final String HTML = "text/html; charset=utf-8";

	private final TestWebServer server = new TestWebServer();

	private final HttpLinkPreviewClient client = client(true, Duration.ofSeconds(1));

	HttpLinkPreviewClientTest() throws Exception {
	}

	@AfterEach
	void stop() {
		client.close();
		server.close();
	}

	@Test
	@DisplayName("Reads og:title and og:site_name")
	void readsOpenGraph() {
		server.page("/og", HTML, """
				<html><head><title>Plain title</title>
				<meta property="og:title" content="  The case for   calm technology ">
				<meta property="og:site_name" content="Calm Journal"></head><body>Body text</body></html>""");

		assertThat(client.fetch(server.url("/og")))
			.isEqualTo(new LinkPreview("The case for calm technology", "Calm Journal", false));
	}

	@Test
	@DisplayName("Falls back to twitter:title, then <title>, decoding entities; the site name is the host")
	void readsTitleFallbacks() {
		server.page("/twitter", HTML, "<head><meta name=\"twitter:title\" content=\"Tweet title\"></head>")
			.page("/title", HTML, "<head><title>\n  Caf&eacute; &amp; Co\n</title></head>");

		assertThat(client.fetch(server.url("/twitter")).title()).isEqualTo("Tweet title");
		assertThat(client.fetch(server.url("/title"))).isEqualTo(new LinkPreview("Café & Co", "127.0.0.1", false));
	}

	@Test
	@DisplayName("Uses the charset from the Content-Type header")
	void usesHeaderCharset() {
		server.page("/latin", "text/html; charset=ISO-8859-1", "<title>Résumé</title>", StandardCharsets.ISO_8859_1);

		assertThat(client.fetch(server.url("/latin")).title()).isEqualTo("Résumé");
	}

	@Test
	@DisplayName("Follows redirects up to the limit and gives up on a loop")
	void followsRedirects() {
		server.redirect("/old", "/new").page("/new", HTML, "<title>Moved here</title>");
		server.redirect("/loop-a", "/loop-b").redirect("/loop-b", "/loop-a");

		assertThat(client.fetch(server.url("/old")).title()).isEqualTo("Moved here");
		LinkPreview loop = client.fetch(server.url("/loop-a"));
		assertThat(loop.isFallback()).isTrue();
		assertThat(loop.title()).isEqualTo(server.url("/loop-a"));
	}

	@Test
	@DisplayName("Falls back to the URL for errors, non-HTML, missing titles and bad schemes")
	void fallsBack() {
		server.status("/missing", 404)
			.page("/pdf", "application/pdf", "%PDF-1.7")
			.page("/untitled", HTML, "<p>No title here</p>");

		for (String url : List.of(server.url("/missing"), server.url("/pdf"), server.url("/untitled"),
				"ftp://example.com/file", "http://127.0.0.1:1/closed-port")) {
			LinkPreview preview = client.fetch(url);
			assertThat(preview.isFallback()).as(url).isTrue();
			assertThat(preview.title()).as(url).isEqualTo(url);
		}
		assertThat(client.fetch(server.url("/pdf")).siteName()).isEqualTo("127.0.0.1");
	}

	@Test
	@DisplayName("Reads at most max-bytes, so a title after that is not found")
	void capsBytesRead() {
		String padding = "<!-- " + "x".repeat(10_000) + " -->";
		server.page("/huge", HTML, "<html><head>" + padding + "<title>Too far down</title></head></html>");

		assertThat(client.fetch(server.url("/huge")).isFallback()).isTrue();
	}

	@Test
	@DisplayName("Gives up after the timeout")
	void timesOut() {
		server.slow("/slow", 3_000);

		long start = System.nanoTime();
		LinkPreview preview = client.fetch(server.url("/slow"));
		long elapsedMillis = (System.nanoTime() - start) / 1_000_000;

		assertThat(preview.isFallback()).isTrue();
		assertThat(elapsedMillis).isLessThan(2_500);
	}

	@Test
	@DisplayName("Clips very long titles")
	void clipsLongTitles() {
		server.page("/long", HTML, "<title>" + "word ".repeat(200) + "</title>");

		assertThat(client.fetch(server.url("/long")).title()).hasSizeLessThanOrEqualTo(300).endsWith("…");
	}

	@Test
	@DisplayName("Never connects to a private address when private hosts are not allowed")
	void refusesPrivateHosts() {
		server.page("/internal", HTML, "<title>Internal admin</title>");
		HttpLinkPreviewClient productionClient = client(false, Duration.ofSeconds(1));

		LinkPreview preview = productionClient.fetch(server.url("/internal"));
		productionClient.close();

		assertThat(preview.isFallback()).isTrue();
		assertThat(preview.title()).isEqualTo(server.url("/internal"));
		assertThat(server.requestCount()).isZero();
	}

	private static HttpLinkPreviewClient client(boolean allowPrivateHosts, Duration timeout) {
		VaultProperties properties = new VaultProperties(List.of(), List.of(), "target/test-uploads",
				new VaultProperties.LinkPreview(timeout, 4096, 2, allowPrivateHosts));
		return new HttpLinkPreviewClient(new PublicAddressPolicy(), properties);
	}

}
