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

/** A file the API sent as a download (Content-Disposition: attachment). */
export interface DownloadedFile {
  blob: Blob;
  /** From the Content-Disposition header; null lets the browser pick a name. */
  fileName: string | null;
}
