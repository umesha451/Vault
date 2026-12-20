package com.vault.common.mapper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Lets MapStruct mappers turn JSON stored as text (jsonb columns such as an article's
 * content) into a JSON tree for the response. Used through {@code @Mapper(uses = ...)}.
 */
@Component
@RequiredArgsConstructor
public class JsonContentMapper {

	private final JsonMapper jsonMapper;

	public JsonNode toJsonNode(String json) {
		return jsonMapper.readTree(json);
	}

}
