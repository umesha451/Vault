package com.vault.inspo.service.impl;

import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.exception.ValidationException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.common.storage.FileStorage;
import com.vault.inspo.client.LinkPreview;
import com.vault.inspo.client.LinkPreviewClient;
import com.vault.inspo.constant.InspoMessageConstant;
import com.vault.inspo.mapper.InspoMapper;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.payload.request.CreateInspoPieceRequestDto;
import com.vault.inspo.payload.response.CreateInspoPieceResponseDto;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.inspo.service.CreateInspoPieceService;
import com.vault.inspo.type.InspoPieceType;
import com.vault.project.constant.ProjectMessageConstant;
import com.vault.project.model.Project;
import com.vault.project.repository.ProjectDao;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class CreateInspoPieceServiceImpl implements CreateInspoPieceService {

	private static final Map<String, String> IMAGE_EXTENSIONS = Map.of("image/png", "png", "image/jpeg", "jpg",
			"image/gif", "gif", "image/webp", "webp");

	private final InspoPieceDao inspoPieceDao;

	private final ProjectDao projectDao;

	private final InspoMapper inspoMapper;

	private final FileStorage fileStorage;

	private final CurrentUserService currentUserService;

	private final LinkPreviewClient linkPreviewClient;

	@Override
	@Transactional
	public ResponseEntityDto createInspoPiece(CreateInspoPieceRequestDto requestDto) throws IOException {
		log.info("createInspoPiece: execution started");

		User currentUser = currentUserService.getCurrentUser();
		Project project = projectDao.findByIdAndOwnerIdAndIsActiveTrue(requestDto.getProjectId(), currentUser.getId())
			.orElseThrow(() -> new EntityNotFoundException(ProjectMessageConstant.PROJECT_ERROR_PROJECT_NOT_FOUND));

		MultipartFile file = requestDto.getFile();
		boolean hasFile = file != null && !file.isEmpty();
		validatePiece(requestDto.getType(), requestDto.getSourceUrl(), requestDto.getExcerpt(), file, hasFile);

		// A link without a title gets the page's own title (or the URL when it cannot be
		// read).
		String title = requestDto.getTitle();
		String siteName = requestDto.getSiteName();
		if (isBlank(title)) {
			if (isBlank(requestDto.getSourceUrl())) {
				throw new ValidationException(InspoMessageConstant.INSPO_ERROR_TITLE_REQUIRED);
			}
			LinkPreview preview = linkPreviewClient.fetch(requestDto.getSourceUrl().strip());
			title = preview.title();
			siteName = isBlank(siteName) ? preview.siteName() : siteName;
		}
		String fileKey = hasFile ? fileStorage.store(file.getInputStream(), IMAGE_EXTENSIONS.get(file.getContentType()))
				: null;

		InspoPiece piece = InspoPiece.create(project, requestDto.getType(), title, requestDto.getSourceUrl(), siteName,
				requestDto.getExcerpt(), fileKey);
		InspoPiece savedPiece = inspoPieceDao.save(piece);
		CreateInspoPieceResponseDto response = inspoMapper.inspoPieceToCreateInspoPieceResponseDto(savedPiece);

		log.info("createInspoPiece: execution ended");
		return new ResponseEntityDto(false, response);
	}

	private static boolean isBlank(String value) {
		return value == null || value.isBlank();
	}

	private void validatePiece(InspoPieceType type, String sourceUrl, String excerpt, MultipartFile file,
			boolean hasFile) {
		type.findViolation(sourceUrl, excerpt, hasFile).ifPresent(violation -> {
			throw new ValidationException(violation);
		});
		if (hasFile && !type.acceptsFile()) {
			throw new ValidationException(InspoMessageConstant.INSPO_ERROR_FILE_NOT_ALLOWED);
		}
		if (hasFile && !IMAGE_EXTENSIONS.containsKey(file.getContentType())) {
			throw new ValidationException(InspoMessageConstant.INSPO_ERROR_UNSUPPORTED_IMAGE_TYPE);
		}
	}

}
