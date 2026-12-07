export interface ApiErrorResult {
  messageKey: string;
  message: string;
}

export interface ApiErrorResponse {
  status: string;
  results: ApiErrorResult[];
}

/** Response of every acknowledgement-only mutation (e.g. deletes). */
export interface AcknowledgementResponse {
  results: { message: string }[];
}
