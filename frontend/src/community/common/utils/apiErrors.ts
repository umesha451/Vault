import { AxiosError } from "axios";

import { ApiErrorResponse } from "~community/common/types/CommonTypes";

/** The backend message enum name of a failed request, or null when there is none. */
export const getMessageKey = (error: AxiosError): string | null => {
  const data = error.response && (error.response.data as ApiErrorResponse);
  return data && data.results && data.results[0]
    ? data.results[0].messageKey
    : null;
};
