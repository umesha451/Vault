import { AxiosResponse } from "axios";

import {
  saveDownloadedFile,
  toDownloadedFile
} from "~community/common/utils/fileDownload";

const response = (disposition: string): AxiosResponse<Blob> =>
  ({
    data: new Blob(["# Title\n"]),
    headers: { "content-disposition": disposition }
  }) as unknown as AxiosResponse<Blob>;

describe("toDownloadedFile", () => {
  it("reads the file name from Content-Disposition", () => {
    const file = toDownloadedFile(
      response('attachment; filename="the-case-for-a-slower-web.md"')
    );
    expect(file.fileName).toBe("the-case-for-a-slower-web.md");
  });

  it("gives no name when the header has none", () => {
    expect(toDownloadedFile(response("attachment")).fileName).toBeNull();
  });
});

describe("saveDownloadedFile", () => {
  it("clicks a download link for the blob and revokes its URL afterwards", () => {
    jest.useFakeTimers();
    const createObjectURL = jest.fn(() => "blob:vault/1");
    const revokeObjectURL = jest.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const click = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function (this: HTMLAnchorElement) {
        expect(this.href).toBe("blob:vault/1");
        expect(this.download).toBe("essays.zip");
      });

    saveDownloadedFile({ blob: new Blob(["zip"]), fileName: "essays.zip" });

    expect(click).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).not.toHaveBeenCalled();
    jest.runAllTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:vault/1");
    click.mockRestore();
    jest.useRealTimers();
  });
});
