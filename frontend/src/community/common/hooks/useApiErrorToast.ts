import { useCallback } from "react";

import { AxiosError } from "axios";

import {
  ARTICLE_ERROR_ARTICLE_NOT_FOUND,
  COMMON_ERROR_FILE_TOO_LARGE,
  COMMON_ERROR_RESOURCE_NOT_FOUND,
  COMMON_ERROR_VALIDATION,
  INSPO_ERROR_LINK_TARGET_NOT_FOUND,
  INSPO_ERROR_PIECE_NOT_FOUND,
  INSPO_ERROR_UNSUPPORTED_IMAGE_TYPE,
  INSPO_ERROR_YOUTUBE_URL_REQUIRED,
  PROJECT_ERROR_PROJECT_NOT_FOUND
} from "~community/common/constants/errorMessageKeys";
import { ToastType } from "~community/common/enums/ToastType";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";
import { ApiErrorResponse } from "~community/common/types/CommonTypes";

const getDescriptionKey = (messageKey: string): string => {
  switch (messageKey) {
    case COMMON_ERROR_VALIDATION:
      return "validation";
    case COMMON_ERROR_RESOURCE_NOT_FOUND:
      return "resourceNotFound";
    case PROJECT_ERROR_PROJECT_NOT_FOUND:
      return "projectNotFound";
    case ARTICLE_ERROR_ARTICLE_NOT_FOUND:
      return "articleNotFound";
    case INSPO_ERROR_PIECE_NOT_FOUND:
      return "pieceNotFound";
    case INSPO_ERROR_LINK_TARGET_NOT_FOUND:
      return "linkTargetNotFound";
    case INSPO_ERROR_UNSUPPORTED_IMAGE_TYPE:
      return "unsupportedImageType";
    case INSPO_ERROR_YOUTUBE_URL_REQUIRED:
      return "youtubeUrlRequired";
    case COMMON_ERROR_FILE_TOO_LARGE:
      return "fileTooLarge";
    default:
      return "genericDescription";
  }
};

/**
 * Shows an error toast for a failed request, worded from the backend `messageKey`.
 * Shared by every mutation's `onError`.
 */
const useApiErrorToast = (): ((error: AxiosError) => void) => {
  const translateText = useTranslator("commonModule", "errors");
  const { setToastMessage } = useToast();

  return useCallback(
    (error: AxiosError) => {
      const data = error.response && (error.response.data as ApiErrorResponse);
      const messageKey =
        data && data.results && data.results[0]
          ? data.results[0].messageKey
          : "";
      setToastMessage({
        toastType: ToastType.ERROR,
        title: translateText(["genericTitle"]),
        description: translateText([getDescriptionKey(messageKey)])
      });
    },
    [setToastMessage, translateText]
  );
};

export default useApiErrorToast;
