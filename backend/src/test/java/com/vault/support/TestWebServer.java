package com.vault.support;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

/** A local web server for link-preview tests: each path returns a fixed response. */
public final class TestWebServer implements AutoCloseable {

	private final HttpServer server;

	private final AtomicInteger requestCount = new AtomicInteger();

	public TestWebServer() throws IOException {
		server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
		server.start();
	}

	public String url(String path) {
		return "http://127.0.0.1:" + server.getAddress().getPort() + path;
	}

	public int requestCount() {
		return requestCount.get();
	}

	public TestWebServer page(String path, String contentType, String body) {
		return page(path, contentType, body, StandardCharsets.UTF_8);
	}

	public TestWebServer page(String path, String contentType, String body, Charset charset) {
		server.createContext(path, exchange -> respond(exchange, 200, contentType, body.getBytes(charset)));
		return this;
	}

	public TestWebServer status(String path, int status) {
		server.createContext(path,
				exchange -> respond(exchange, status, "text/html", "<title>Error</title>".getBytes()));
		return this;
	}

	public TestWebServer redirect(String path, String location) {
		server.createContext(path, exchange -> {
			exchange.getResponseHeaders().add("Location", location);
			respond(exchange, 302, "text/html", new byte[0]);
		});
		return this;
	}

	public TestWebServer slow(String path, long delayMillis) {
		server.createContext(path, exchange -> {
			requestCount.incrementAndGet();
			sleep(delayMillis);
			byte[] body = "<title>Too late</title>".getBytes();
			exchange.getResponseHeaders().add("Content-Type", "text/html");
			exchange.sendResponseHeaders(200, body.length);
			try (OutputStream out = exchange.getResponseBody()) {
				out.write(body);
			}
		});
		return this;
	}

	private void respond(HttpExchange exchange, int status, String contentType, byte[] body) throws IOException {
		requestCount.incrementAndGet();
		exchange.getResponseHeaders().add("Content-Type", contentType);
		exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length);
		try (OutputStream out = exchange.getResponseBody()) {
			out.write(body);
		}
	}

	private static void sleep(long millis) {
		java.util.concurrent.locks.LockSupport.parkNanos(millis * 1_000_000);
	}

	@Override
	public void close() {
		server.stop(0);
	}

}
