package com.vault.comment.service.impl;

import com.vault.article.constant.ArticleMessageConstant;
import com.vault.article.model.Article;
import com.vault.article.repository.ArticleDao;
import com.vault.comment.constant.CommentMessageConstant;
import com.vault.comment.mapper.CommentMapper;
import com.vault.comment.model.Comment;
import com.vault.comment.payload.request.CreateCommentRequestDto;
import com.vault.comment.payload.response.CreateCommentResponseDto;
import com.vault.comment.repository.CommentDao;
import com.vault.comment.service.CreateCommentService;
import com.vault.common.exception.ValidationException;
import com.vault.inspo.constant.InspoMessageConstant;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.repository.InspoPieceDao;
import com.vault.common.exception.EntityNotFoundException;
import com.vault.common.payload.response.ResponseEntityDto;
import com.vault.user.model.User;
import com.vault.user.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Starts a comment thread on an article passage or on an Inspo piece. */
@Slf4j
@Service
@RequiredArgsConstructor
public class CreateCommentServiceImpl implements CreateCommentService {

	private final CommentDao commentDao;

	private final ArticleDao articleDao;

	private final InspoPieceDao inspoPieceDao;

	private final CommentMapper commentMapper;

	private final CurrentUserService currentUserService;

	@Override
	@Transactional
	public ResponseEntityDto createComment(CreateCommentRequestDto requestDto) {
		log.info("createComment: execution started");

		validateTarget(requestDto);
		User currentUser = currentUserService.getCurrentUser();
		Comment comment = requestDto.getArticleId() != null ? commentOnArticle(requestDto, currentUser)
				: commentOnPiece(requestDto, currentUser);

		Comment savedComment = commentDao.saveAndFlush(comment);
		CreateCommentResponseDto response = commentMapper.commentToCreateCommentResponseDto(savedComment);

		log.info("createComment: execution ended");
		return new ResponseEntityDto(false, response);
	}

	private void validateTarget(CreateCommentRequestDto requestDto) {
		boolean hasArticle = requestDto.getArticleId() != null;
		if (hasArticle == (requestDto.getPieceId() != null)) {
			throw new ValidationException(CommentMessageConstant.COMMENT_ERROR_TARGET_REQUIRED);
		}
		if (hasArticle && (requestDto.getQuote() == null || requestDto.getQuote().isBlank())) {
			throw new ValidationException(CommentMessageConstant.COMMENT_ERROR_QUOTE_REQUIRED);
		}
	}

	private Comment commentOnArticle(CreateCommentRequestDto requestDto, User author) {
		Article article = articleDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(requestDto.getArticleId(), author.getId())
			.orElseThrow(() -> new EntityNotFoundException(ArticleMessageConstant.ARTICLE_ERROR_ARTICLE_NOT_FOUND));
		return Comment.onArticle(author.getId(), article, requestDto.getQuote(), requestDto.getBody());
	}

	private Comment commentOnPiece(CreateCommentRequestDto requestDto, User author) {
		InspoPiece piece = inspoPieceDao
			.findByIdAndIsActiveTrueAndProject_OwnerIdAndProject_IsActiveTrue(requestDto.getPieceId(), author.getId())
			.orElseThrow(() -> new EntityNotFoundException(InspoMessageConstant.INSPO_ERROR_PIECE_NOT_FOUND));
		return Comment.onPiece(author.getId(), piece, requestDto.getBody());
	}

}
