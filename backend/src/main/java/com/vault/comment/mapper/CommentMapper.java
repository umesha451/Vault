package com.vault.comment.mapper;

import com.vault.comment.model.Comment;
import com.vault.comment.model.CommentReply;
import com.vault.comment.payload.response.CommentThreadResponseDto;
import com.vault.comment.payload.response.CommentThreadResponseDto.CommentThreadReplyDto;
import com.vault.comment.payload.response.CreateCommentReplyResponseDto;
import com.vault.comment.payload.response.CreateCommentResponseDto;
import com.vault.comment.payload.response.ReopenCommentResponseDto;
import com.vault.comment.payload.response.ResolveCommentResponseDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CommentMapper {

	@Mapping(target = "articleId", source = "article.id")
	@Mapping(target = "pieceId", source = "piece.id")
	CreateCommentResponseDto commentToCreateCommentResponseDto(Comment comment);

	@Mapping(target = "articleId", source = "article.id")
	@Mapping(target = "pieceId", source = "piece.id")
	CommentThreadResponseDto commentToCommentThreadResponseDto(Comment comment);

	CommentThreadReplyDto commentReplyToCommentThreadReplyDto(CommentReply reply);

	@Mapping(target = "commentId", source = "comment.id")
	CreateCommentReplyResponseDto commentReplyToCreateCommentReplyResponseDto(CommentReply reply);

	ResolveCommentResponseDto commentToResolveCommentResponseDto(Comment comment);

	ReopenCommentResponseDto commentToReopenCommentResponseDto(Comment comment);

}
