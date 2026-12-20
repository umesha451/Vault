package com.vault.common.storage;

import com.vault.common.config.VaultProperties;
import com.vault.common.constant.CommonMessageConstant;
import com.vault.common.exception.EntityNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

/** Stores files in a folder on disk (vault.storage-local-dir). For development. */
@Slf4j
@Component
public class LocalFileStorage implements FileStorage {

	private final Path root;

	public LocalFileStorage(VaultProperties vaultProperties) {
		this.root = Path.of(vaultProperties.storageLocalDir()).toAbsolutePath().normalize();
	}

	@Override
	public String store(InputStream content, String extension) throws IOException {
		Files.createDirectories(root);
		String key = UUID.randomUUID() + "." + extension;
		Files.copy(content, root.resolve(key));
		return key;
	}

	@Override
	public Resource load(String key) {
		Path file = root.resolve(key).normalize();
		// Keys are generated here, but never let one point outside the storage folder.
		if (!file.startsWith(root) || !Files.isRegularFile(file)) {
			throw new EntityNotFoundException(CommonMessageConstant.COMMON_ERROR_FILE_NOT_FOUND);
		}
		return new FileSystemResource(file);
	}

	@Override
	public boolean delete(String key) {
		Path file = root.resolve(key).normalize();
		if (!file.startsWith(root) || !Files.isRegularFile(file)) {
			return false;
		}
		boolean isDeleted = file.toFile().delete();
		if (!isDeleted) {
			log.warn("delete: could not remove stored file {}", key);
		}
		return isDeleted;
	}

}
