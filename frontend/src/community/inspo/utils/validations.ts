import * as Yup from "yup";

import { TranslateText } from "~community/common/hooks/useTranslator";
import {
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_PIECE_TITLE_LENGTH,
  MAX_SOURCE_URL_LENGTH
} from "~community/inspo/constants/inspoConstants";
import { InspoPieceType } from "~community/inspo/types/InspoTypes";
import { getYouTubeVideoId } from "~community/inspo/utils/inspoUtils";

const HTTP_URL = /^https?:\/\/\S+$/;

/** A link the server can read a title from. */
export const isHttpUrl = (value: string): boolean =>
  HTTP_URL.test(value.trim());

/** Mirrors the backend rules in InspoPieceType, so errors show before submitting. */
export const addInspoValidation = (translateText: TranslateText) =>
  Yup.object({
    type: Yup.mixed<InspoPieceType>()
      .oneOf(Object.values(InspoPieceType))
      .required(),
    // With a link the title may stay empty: the server reads it from the page.
    title: Yup.string()
      .trim()
      .when("sourceUrl", ([sourceUrl], schema) =>
        sourceUrl && isHttpUrl(sourceUrl)
          ? schema
          : schema.required(translateText(["titleRequired"]))
      )
      .max(
        MAX_PIECE_TITLE_LENGTH,
        translateText(["titleTooLong"], { max: MAX_PIECE_TITLE_LENGTH })
      ),
    sourceUrl: Yup.string()
      .trim()
      .max(MAX_SOURCE_URL_LENGTH)
      .test("http", translateText(["urlInvalid"]), (value) =>
        value ? HTTP_URL.test(value) : true
      )
      .when("type", ([type], schema) => {
        if (type === InspoPieceType.VIDEO) {
          return schema
            .required(translateText(["videoUrlInvalid"]))
            .test("youtube", translateText(["videoUrlInvalid"]), (value) =>
              Boolean(value && getYouTubeVideoId(value))
            );
        }
        if (type === InspoPieceType.LINK) {
          return schema.required(translateText(["urlRequired"]));
        }
        return schema;
      }),
    excerpt: Yup.string()
      .trim()
      .when("type", ([type], schema) =>
        type === InspoPieceType.ARTICLE
          ? schema.required(translateText(["excerptRequired"]))
          : schema
      ),
    file: Yup.mixed<File>()
      .nullable()
      .when("type", ([type], schema) =>
        type === InspoPieceType.IMAGE
          ? schema
              .required(translateText(["imageRequired"]))
              .test("type", translateText(["imageType"]), (file) =>
                Boolean(file && IMAGE_MIME_TYPES.includes(file.type))
              )
              .test("size", translateText(["imageSize"]), (file) =>
                Boolean(file && file.size <= MAX_IMAGE_BYTES)
              )
          : schema
      )
  });
