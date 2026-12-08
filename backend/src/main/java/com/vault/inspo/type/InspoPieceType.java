package com.vault.inspo.type;

import com.vault.inspo.constant.InspoMessageConstant;

import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Kinds of inspiration piece. Each kind states what it needs, so validation needs no
 * switch and a new kind is one new constant.
 */
public enum InspoPieceType {

	/** An excerpt from an article, with an optional link to it. */
	ARTICLE {
		@Override
		public Optional<InspoMessageConstant> findViolation(String sourceUrl, String excerpt, boolean hasFile) {
			return isBlank(excerpt) ? Optional.of(InspoMessageConstant.INSPO_ERROR_EXCERPT_REQUIRED) : Optional.empty();
		}
	},

	/** An uploaded image. */
	IMAGE {
		@Override
		public Optional<InspoMessageConstant> findViolation(String sourceUrl, String excerpt, boolean hasFile) {
			return hasFile ? Optional.empty() : Optional.of(InspoMessageConstant.INSPO_ERROR_IMAGE_REQUIRED);
		}

		@Override
		public boolean acceptsFile() {
			return true;
		}
	},

	/** A YouTube video. */
	VIDEO {
		@Override
		public Optional<InspoMessageConstant> findViolation(String sourceUrl, String excerpt, boolean hasFile) {
			return isBlank(sourceUrl) || !YOUTUBE_URL.matcher(sourceUrl).find()
					? Optional.of(InspoMessageConstant.INSPO_ERROR_YOUTUBE_URL_REQUIRED) : Optional.empty();
		}
	},

	/** A link to any web page. */
	LINK {
		@Override
		public Optional<InspoMessageConstant> findViolation(String sourceUrl, String excerpt, boolean hasFile) {
			return isBlank(sourceUrl) ? Optional.of(InspoMessageConstant.INSPO_ERROR_SOURCE_URL_REQUIRED)
					: Optional.empty();
		}
	};

	private static final Pattern YOUTUBE_URL = Pattern
		.compile("^https?://(www\\.|m\\.)?(youtube\\.com/(watch\\?v=|shorts/|embed/)|youtu\\.be/)[\\w-]{11}");

	/** The rule this piece breaks, if any. */
	public abstract Optional<InspoMessageConstant> findViolation(String sourceUrl, String excerpt, boolean hasFile);

	/** Whether an uploaded file belongs to this kind. */
	public boolean acceptsFile() {
		return false;
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}

}
