package com.vault.common.storage;

import org.springframework.core.io.Resource;

import java.io.IOException;
import java.io.InputStream;

/**
 * Where uploaded files live. {@link LocalFileStorage} serves development; an
 * S3-compatible implementation can replace it without touching the services.
 *
 * <p>
 * IOException is not caught anywhere: it reaches the global exception handler.
 */
public interface FileStorage {

	/**
	 * Stores the content under a new unique key with the given extension and returns the
	 * key.
	 */
	String store(InputStream content, String extension) throws IOException;

	/** Loads a stored file. */
	Resource load(String key);

	/**
	 * Removes a stored file. Returns whether a file was removed; a missing file is not an
	 * error, so deleting twice is safe.
	 */
	boolean delete(String key);

}
