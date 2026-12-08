package com.vault.comment.repository;

import com.vault.comment.model.CommentReply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommentReplyDao extends JpaRepository<CommentReply, Long> {

}
