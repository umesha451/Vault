package com.vault.article.markdown;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Article Markdown Writer")
class ArticleMarkdownWriterTest {

	private final ArticleMarkdownWriter writer = new ArticleMarkdownWriter(JsonMapper.builder().build());

	private static String doc(String content) {
		return "{\"type\":\"doc\",\"content\":[" + content + "]}";
	}

	private static String paragraph(String content) {
		return "{\"type\":\"paragraph\",\"content\":[" + content + "]}";
	}

	private static String text(String value, String... marks) {
		String markJson = String.join(",", marks);
		return "{\"type\":\"text\",\"text\":\"" + value + "\""
				+ (marks.length > 0 ? ",\"marks\":[" + markJson + "]" : "") + "}";
	}

	private static String mark(String type) {
		return "{\"type\":\"" + type + "\"}";
	}

	@Test
	@DisplayName("Title becomes a level-1 heading and headings keep their level")
	void titleAndHeadings() {
		String markdown = writer.toMarkdown("A slower web",
				doc("{\"type\":\"heading\",\"attrs\":{\"level\":2},\"content\":[" + text("Why") + "]},"
						+ paragraph(text("Plain."))));

		assertThat(markdown).isEqualTo("# A slower web\n\n## Why\n\nPlain.\n");
	}

	@Test
	@DisplayName("Bold, italic, strike, code and links are converted; comment marks are dropped")
	void inlineMarks() {
		String markdown = writer.toMarkdown("",
				doc(paragraph(text("bold", mark("bold")) + "," + text(" and ") + "," + text("italic", mark("italic"))
						+ "," + text(" ") + "," + text("gone", mark("strike")) + "," + text(" ") + ","
						+ text("x = 1", mark("code")) + "," + text(" ") + ","
						+ text("site", "{\"type\":\"link\",\"attrs\":{\"href\":\"https://example.com/a (b)\"}}") + ","
						+ text(" noted", "{\"type\":\"comment\",\"attrs\":{\"commentId\":4}}"))));

		assertThat(markdown)
			.isEqualTo("**bold** and *italic* ~~gone~~ `x = 1` [site](https://example.com/a%20%28b%29) noted\n");
	}

	@Test
	@DisplayName("Adjacent runs with the same marks merge, and spaces stay outside the markers")
	void mergesRunsAndMovesSpaces() {
		String markdown = writer.toMarkdown("",
				doc(paragraph(text("one ", mark("bold")) + ","
						+ text("two ", mark("bold"), "{\"type\":\"comment\",\"attrs\":{\"commentId\":1}}") + ","
						+ text("end"))));

		assertThat(markdown).isEqualTo("**one two** end\n");
	}

	@Test
	@DisplayName("Bullet, numbered and nested lists, quotes and rules are converted")
	void blocks() {
		String item = "{\"type\":\"listItem\",\"content\":[" + paragraph(text("first")) + ","
				+ "{\"type\":\"bulletList\",\"content\":[{\"type\":\"listItem\",\"content\":["
				+ paragraph(text("inner")) + "]}]}]}";
		String markdown = writer.toMarkdown("", doc("{\"type\":\"bulletList\",\"content\":[" + item + "]},"
				+ "{\"type\":\"orderedList\",\"attrs\":{\"start\":3},\"content\":[{\"type\":\"listItem\",\"content\":["
				+ paragraph(text("three")) + "]},{\"type\":\"listItem\",\"content\":[" + paragraph(text("four"))
				+ "]}]}," + "{\"type\":\"blockquote\",\"content\":[" + paragraph(text("said")) + ","
				+ paragraph(text("again")) + "]}," + "{\"type\":\"horizontalRule\"}"));

		assertThat(markdown).isEqualTo("- first\n  - inner\n\n3. three\n4. four\n\n> said\n>\n> again\n\n---\n");
	}

	@Test
	@DisplayName("Markdown characters in text are escaped so the text reads the same")
	void escapesText() {
		String markdown = writer.toMarkdown("Notes_v2 *draft*", doc(paragraph(text("# not a heading")) + ","
				+ paragraph(text("1. not a list")) + "," + paragraph(text("a [b] c_d"))));

		assertThat(markdown)
			.isEqualTo("# Notes\\_v2 \\*draft\\*\n\n\\# not a heading\n\n1\\. not a list\n\na \\[b\\] c\\_d\n");
	}

	@Test
	@DisplayName("An empty article gives an empty file; no content gives the title only")
	void emptyArticle() {
		assertThat(writer.toMarkdown("", null)).isEqualTo("\n");
		assertThat(writer.toMarkdown("Only a title", doc(""))).isEqualTo("# Only a title\n");
	}

	@Test
	@DisplayName("File names are lower-case, ASCII and dash-separated, with a fallback for no title")
	void fileNames() {
		assertThat(writer.fileNameStem("The case for a slower web!")).isEqualTo("the-case-for-a-slower-web");
		assertThat(writer.fileNameStem("Café / Über ../etc")).isEqualTo("cafe-uber-etc");
		assertThat(writer.fileNameStem("  ")).isEqualTo("untitled");
		assertThat(writer.fileNameStem("x".repeat(200))).hasSize(80);
	}

}
