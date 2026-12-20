package com.vault.inspo.repository.impl;

import com.vault.inspo.model.InspoLink;
import com.vault.inspo.model.InspoLinkId_;
import com.vault.inspo.model.InspoLink_;
import com.vault.inspo.model.InspoPiece;
import com.vault.inspo.model.InspoPiece_;
import com.vault.inspo.payload.response.InspoGraphResponseDto;
import com.vault.inspo.payload.response.InspoGraphResponseDto.InspoGraphNodeDto;
import com.vault.inspo.repository.InspoPieceRepository;
import com.vault.inspo.type.InspoPieceType;
import com.vault.project.model.Project;
import com.vault.project.model.Project_;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Tuple;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class InspoPieceRepositoryImpl implements InspoPieceRepository {

	private static final String ID = "id";

	private static final String TYPE = "type";

	private static final String TITLE = "title";

	private static final String IS_LINKED = "isLinked";

	private final EntityManager entityManager;

	@Override
	public InspoGraphResponseDto findInspoGraph(Long projectId, Long articleId, Long ownerId) {
		CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
		CriteriaQuery<Tuple> query = criteriaBuilder.createTupleQuery();
		Root<InspoPiece> piece = query.from(InspoPiece.class);
		Join<InspoPiece, Project> project = piece.join(InspoPiece_.project);

		Subquery<Integer> link = query.subquery(Integer.class);
		Root<InspoLink> linkRoot = link.from(InspoLink.class);
		link.select(criteriaBuilder.literal(1))
			.where(criteriaBuilder.equal(linkRoot.get(InspoLink_.id).get(InspoLinkId_.pieceId),
					piece.get(InspoPiece_.id)),
					criteriaBuilder.equal(linkRoot.get(InspoLink_.id).get(InspoLinkId_.articleId), articleId));

		query
			.multiselect(piece.get(InspoPiece_.id).alias(ID), piece.get(InspoPiece_.type).alias(TYPE),
					piece.get(InspoPiece_.title).alias(TITLE),
					criteriaBuilder.<Boolean>selectCase()
						.when(criteriaBuilder.exists(link), true)
						.otherwise(false)
						.alias(IS_LINKED))
			.where(criteriaBuilder.equal(project.get(Project_.id), projectId),
					criteriaBuilder.equal(project.get(Project_.ownerId), ownerId),
					criteriaBuilder.isTrue(project.get(Project_.isActive)),
					criteriaBuilder.isTrue(piece.get(InspoPiece_.isActive)))
			.orderBy(criteriaBuilder.asc(piece.get(InspoPiece_.createdAt)),
					criteriaBuilder.asc(piece.get(InspoPiece_.id)));

		List<InspoGraphNodeDto> nodes = new ArrayList<>();
		for (Tuple row : entityManager.createQuery(query).getResultList()) {
			InspoGraphNodeDto node = new InspoGraphNodeDto();
			node.setId(row.get(ID, Long.class));
			node.setType(row.get(TYPE, InspoPieceType.class));
			node.setTitle(row.get(TITLE, String.class));
			node.setIsLinked(row.get(IS_LINKED, Boolean.class));
			nodes.add(node);
		}
		InspoGraphResponseDto response = new InspoGraphResponseDto();
		response.setNodes(nodes);
		return response;
	}

}
