import { AxiosResponse } from "axios";

import { DownloadedFile } from "~community/common/types/CommonTypes";

const ATTACHMENT_FILE_NAME = /filename="([^"]+)"/;

/**
 * Reads the file name from the response's Content-Disposition header. Shared by the
 * article and project export hooks (FR-20).
 */
export const toDownloadedFile = (
  response: AxiosResponse<Blob>
): DownloadedFile => {
  const match = ATTACHMENT_FILE_NAME.exec(
    String(response.headers["content-disposition"])
  );
  return { blob: response.data, fileName: match && match[1] };
};

/** Hands the file to the browser's download manager. */
export const saveDownloadedFile = ({
  blob,
  fileName
}: DownloadedFile): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "";
  if (fileName) link.download = fileName;
  link.click();
  // Revoked on the next task: some browsers start the download after click() returns.
  setTimeout(() => URL.revokeObjectURL(url));
};
