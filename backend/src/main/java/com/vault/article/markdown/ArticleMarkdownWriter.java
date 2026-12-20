package com.vault.article.markdown;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Turns an article (title + TipTap JSON) into Markdown and a file name. Shared by the
 * single-article and whole-project exports (FR-20). Comment marks and readability
 * highlights are not exported; underline has no Markdown form and is written as plain
 * text.
 */
@Component
@RequiredArgsConstructor
public class ArticleMarkdownWriter {

	private static final String UNTITLED_FILE_NAME = "untitled";

	private static final int MAX_FILE_NAME_LENGTH = 80;

	private static final Pattern NOT_FILE_NAME_CHARACTER = Pattern.compile("[^\\p{L}\\p{N}]+");

	private static final Pattern INLINE_SPECIAL_CHARACTER = Pattern.compile("([\\\\`*_\\[\\]<~])");

	private static final Pattern BLOCK_START_MARKER = Pattern.compile("^(#{1,6}\\s|>|[-+]\\s)");

	private static final Pattern ORDERED_LIST_START = Pattern.compile("^(\\d+)([.)]\\s)");

	private static final String BLOCK_SEPARATOR = "\n\n";

	private final JsonMapper jsonMapper;

	/** The whole file: the title as a level-1 heading, then the body. */
	public String toMarkdown(String title, String contentJson) {
		List<String> parts = new ArrayList<>();
		if (!title.isBlank()) {
			parts.add("# " + escapeInline(title.strip()));
		}
		if (contentJson != null) {
			String body = blocks(jsonMapper.readTree(contentJson).path("content"), BLOCK_SEPARATOR);
			if (!body.isBlank()) {
				parts.add(body);
			}
		}
		return String.join(BLOCK_SEPARATOR, parts) + "\n";
	}

	/**
	 * A safe file name stem from the title, e.g. "The case for a slower web" →
	 * "the-case-for-a-slower-web".
	 */
	public String fileNameStem(String title) {
		String ascii = Normalizer.normalize(title, Normalizer.Form.NFKD).replaceAll("\\p{M}", "");
		String stem = NOT_FILE_NAME_CHARACTER.matcher(ascii.toLowerCase(Locale.ROOT)).replaceAll("-");
		stem = stem.replaceAll("^-+|-+$", "");
		if (stem.length() > MAX_FILE_NAME_LENGTH) {
			stem = stem.substring(0, MAX_FILE_NAME_LENGTH).replaceAll("-+$", "");
		}
		return stem.isEmpty() ? UNTITLED_FILE_NAME : stem;
	}

	private String blocks(JsonNode nodes, String separator) {
		List<String> rendered = new ArrayList<>();
		for (JsonNode node : nodes.values()) {
			String block = block(node);
			if (!block.isEmpty()) {
				rendered.add(block);
			}
		}
		return String.join(separator, rendered);
	}

	private String block(JsonNode node) {
		JsonNode content = node.path("content");
		return switch (node.path("type").asString("")) {
			case "paragraph" -> escapeBlockStart(inline(content));
			case "heading" ->
				"#".repeat(Math.clamp(node.path("attrs").path("level").asInt(2), 1, 6)) + " " + inline(content);
			case "blockquote" -> prefixLines(blocks(content, BLOCK_SEPARATOR), "> ", ">");
			case "bulletList" -> list(content, false, 1);
			case "orderedList" -> list(content, true, node.path("attrs").path("start").asInt(1));
			case "codeBlock" ->
				"```" + node.path("attrs").path("language").asString("") + "\n" + plainText(content) + "\n```";
			case "horizontalRule" -> "---";
			default -> blocks(content, BLOCK_SEPARATOR);
		};
	}

	private String list(JsonNode items, boolean ordered, int start) {
		List<String> rendered = new ArrayList<>();
		int number = start;
		for (JsonNode item : items.values()) {
			String marker = ordered ? number + ". " : "- ";
			String body = blocks(item.path("content"), "\n");
			rendered.add(marker + body.replace("\n", "\n" + " ".repeat(marker.length())));
			number++;
		}
		return String.join("\n", rendered);
	}

	/**
	 * Runs of text with the same marks are merged first, so "**a****b**" becomes
	 * "**ab**".
	 */
	private String inline(JsonNode nodes) {
		StringBuilder markdown = new StringBuilder();
		StringBuilder run = new StringBuilder();
		JsonNode runMarks = null;
		for (JsonNode node : nodes.values()) {
			String type = node.path("type").asString("");
			if ("text".equals(type) && runMarks != null && sameMarks(runMarks, node.path("marks"))) {
				run.append(node.path("text").asString(""));
				continue;
			}
			markdown.append(formatRun(run.toString(), runMarks));
			run.setLength(0);
			runMarks = null;
			if ("text".equals(type)) {
				run.append(node.path("text").asString(""));
				runMarks = node.path("marks");
			}
			else if ("hardBreak".equals(type)) {
				markdown.append("  \n");
			}
		}
		markdown.append(formatRun(run.toString(), runMarks));
		return markdown.toString();
	}

	private boolean sameMarks(JsonNode first, JsonNode second) {
		return markdownMarks(first).equals(markdownMarks(second));
	}

	/**
	 * Only the marks Markdown can express, in a fixed order; comment marks are dropped.
	 */
	private List<String> markdownMarks(JsonNode marks) {
		List<String> kept = new ArrayList<>();
		for (JsonNode mark : marks.values()) {
			String type = mark.path("type").asString("");
			if ("link".equals(type)) {
				kept.add("link:" + mark.path("attrs").path("href").asString(""));
			}
			else if (List.of("bold", "italic", "strike", "code").contains(type)) {
				kept.add(type);
			}
		}
		kept.sort(String::compareTo);
		return kept;
	}

	private String formatRun(String text, JsonNode marks) {
		if (text.isEmpty() || marks == null) {
			return "";
		}
		List<String> kept = markdownMarks(marks);
		String leading = text.substring(0, text.length() - text.stripLeading().length());
		String trailing = text.substring(text.stripTrailing().length());
		String core = text.strip();
		if (core.isEmpty()) {
			return text;
		}
		String formatted = kept.contains("code") ? "`" + core.replace("`", "\\`") + "`" : escapeInline(core);
		if (kept.contains("strike")) {
			formatted = "~~" + formatted + "~~";
		}
		if (kept.contains("italic")) {
			formatted = "*" + formatted + "*";
		}
		if (kept.contains("bold")) {
			formatted = "**" + formatted + "**";
		}
		for (String mark : kept) {
			if (mark.startsWith("link:")) {
				formatted = "[" + formatted + "](" + escapeHref(mark.substring("link:".length())) + ")";
			}
		}
		return leading + formatted + trailing;
	}

	private String plainText(JsonNode nodes) {
		StringBuilder text = new StringBuilder();
		for (JsonNode node : nodes.values()) {
			text.append(node.path("text").asString(""));
		}
		return text.toString();
	}

	private String escapeInline(String text) {
		return INLINE_SPECIAL_CHARACTER.matcher(text).replaceAll("\\\\$1");
	}

	/**
	 * A paragraph that starts like a heading, quote or list item would change meaning.
	 */
	private String escapeBlockStart(String text) {
		if (BLOCK_START_MARKER.matcher(text).find()) {
			return "\\" + text;
		}
		return ORDERED_LIST_START.matcher(text).replaceFirst("$1\\\\$2");
	}

	private String escapeHref(String href) {
		return href.replace(" ", "%20").replace("(", "%28").replace(")", "%29");
	}

	private String prefixLines(String text, String prefix, String emptyLinePrefix) {
		List<String> lines = new ArrayList<>();
		for (String line : text.split("\n", -1)) {
			lines.add(line.isEmpty() ? emptyLinePrefix : prefix + line);
		}
		return String.join("\n", lines);
	}

}
