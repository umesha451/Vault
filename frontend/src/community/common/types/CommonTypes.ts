export interface ApiErrorResult {
  messageKey: string;
  message: string;
}

export interface ApiErrorResponse {
  status: string;
  results: ApiErrorResult[];
}
