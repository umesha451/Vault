package com.vault.inspo.type;

import com.vault.inspo.constant.InspoMessageConstant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("InspoPieceType rules")
class InspoPieceTypeTest {

	@Test
	@DisplayName("ARTICLE needs an excerpt")
	void articleNeedsExcerpt() {
		assertThat(InspoPieceType.ARTICLE.findViolation(null, " ", false))
			.contains(InspoMessageConstant.INSPO_ERROR_EXCERPT_REQUIRED);
		assertThat(InspoPieceType.ARTICLE.findViolation(null, "Kept words", false)).isEmpty();
	}

	@Test
	@DisplayName("IMAGE needs a file and is the only kind that accepts one")
	void imageNeedsFile() {
		assertThat(InspoPieceType.IMAGE.findViolation(null, null, false))
			.contains(InspoMessageConstant.INSPO_ERROR_IMAGE_REQUIRED);
		assertThat(InspoPieceType.IMAGE.findViolation(null, null, true)).isEmpty();
		assertThat(InspoPieceType.IMAGE.acceptsFile()).isTrue();
		assertThat(InspoPieceType.LINK.acceptsFile()).isFalse();
	}

	@ParameterizedTest
	@ValueSource(strings = { "https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ",
			"https://youtube.com/shorts/dQw4w9WgXcQ", "http://m.youtube.com/watch?v=dQw4w9WgXcQ&t=10" })
	@DisplayName("VIDEO accepts YouTube links")
	void videoAcceptsYouTube(String url) {
		assertThat(InspoPieceType.VIDEO.findViolation(url, null, false)).isEmpty();
	}

	@ParameterizedTest
	@ValueSource(strings = { "https://vimeo.com/123", "https://youtube.com/watch?v=short", "" })
	@DisplayName("VIDEO rejects other links")
	void videoRejectsOthers(String url) {
		assertThat(InspoPieceType.VIDEO.findViolation(url, null, false))
			.contains(InspoMessageConstant.INSPO_ERROR_YOUTUBE_URL_REQUIRED);
	}

	@Test
	@DisplayName("LINK needs a source URL")
	void linkNeedsUrl() {
		assertThat(InspoPieceType.LINK.findViolation(null, null, false))
			.contains(InspoMessageConstant.INSPO_ERROR_SOURCE_URL_REQUIRED);
		assertThat(InspoPieceType.LINK.findViolation("https://example.com", null, false)).isEmpty();
	}

}
