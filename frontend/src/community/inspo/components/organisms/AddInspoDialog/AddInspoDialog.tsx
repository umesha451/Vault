import {
  ChangeEvent,
  FC,
  SyntheticEvent,
  useEffect,
  useRef,
  useState
} from "react";

import { useFormik } from "formik";

import { ROUTES } from "~community/common/constants/routes";
import { ToastType } from "~community/common/enums/ToastType";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";
import {
  useCreateInspoLink,
  useCreateInspoPiece,
  useGetLinkPreview
} from "~community/inspo/api/InspoApi";
import {
  ADD_INSPO_INITIAL_VALUES,
  IMAGE_MIME_TYPES,
  PIECE_TYPE_ORDER
} from "~community/inspo/constants/inspoConstants";
import {
  AddInspoFormData,
  InspoPieceType
} from "~community/inspo/types/InspoTypes";
import {
  addInspoValidation,
  isHttpUrl
} from "~community/inspo/utils/validations";

interface Props {
  isOpen: boolean;
  projectId: number;
  /** The new piece is linked to this article, so it joins its graph. */
  articleId: number;
  onClose: () => void;
}

const FIELD_CLASS =
  "min-h-9 rounded-lg border border-divider bg-bg px-2.5 text-label text-text placeholder:text-text-faint";

/** "Add to Inspo": an excerpt, image, YouTube video or link, linked to the open article. */
const AddInspoDialog: FC<Props> = ({
  isOpen,
  projectId,
  articleId,
  onClose
}) => {
  const translateText = useTranslator("inspoModule", "addDialog");
  const typeText = useTranslator("inspoModule", "types");
  const showErrorToast = useApiErrorToast();
  const { setToastMessage } = useToast();
  const dialogRef = useRef<HTMLDialogElement>(null);
  /** The link whose title the server is reading; null when there is none to read. */
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  /** The link whose preview was already put into the form, so it fills it only once. */
  const appliedPreviewUrl = useRef<string | null>(null);
  const linkPreview = useGetLinkPreview(previewUrl);

  const createLink = useCreateInspoLink(() => {
    setToastMessage({
      toastType: ToastType.SUCCESS,
      title: translateText(["added"])
    });
  }, showErrorToast);

  const createPiece = useCreateInspoPiece((piece) => {
    createLink.mutate({ articleId, pieceId: piece.id });
    handleClose();
  }, showErrorToast);

  const formik = useFormik<AddInspoFormData>({
    initialValues: ADD_INSPO_INITIAL_VALUES,
    validationSchema: addInspoValidation(translateText),
    validateOnBlur: false,
    onSubmit: (values) => {
      if (createPiece.isPending) return;
      createPiece.mutate({
        projectId,
        type: values.type,
        title: values.title.trim(),
        sourceUrl: values.sourceUrl.trim(),
        siteName: values.siteName.trim(),
        excerpt: values.excerpt.trim(),
        file: values.type === InspoPieceType.IMAGE ? values.file : null
      });
    }
  });

  const { setFieldValue } = formik;
  const preview = linkPreview.data;
  const isTitleEmpty = formik.values.title.trim() === "";

  // Fill the title and site name once the server has read the page; a title the user typed stays.
  useEffect(() => {
    if (!preview || !previewUrl || appliedPreviewUrl.current === previewUrl)
      return;
    appliedPreviewUrl.current = previewUrl;
    void setFieldValue("siteName", preview.siteName);
    if (isTitleEmpty) void setFieldValue("title", preview.title);
  }, [preview, previewUrl, isTitleEmpty, setFieldValue]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function handleClose(): void {
    formik.resetForm();
    setPreviewUrl(null);
    appliedPreviewUrl.current = null;
    onClose();
  }

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>): void => {
    event.preventDefault();
    handleClose();
  };

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>): void => {
    formik.handleChange(event);
    // The site name belonged to the old link.
    void setFieldValue("siteName", "");
    setPreviewUrl(null);
    appliedPreviewUrl.current = null;
  };

  /** Leaving the link field reads the page's title, unless the user already wrote one. */
  const handleUrlBlur = (): void => {
    const url = formik.values.sourceUrl.trim();
    if (isTitleEmpty && isHttpUrl(url)) setPreviewUrl(url);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const files = event.currentTarget.files;
    formik.setFieldValue("file", files ? files.item(0) : null);
  };

  const getError = (field: keyof AddInspoFormData): string | null => {
    const error = formik.errors[field];
    return formik.submitCount > 0 && typeof error === "string" ? error : null;
  };

  const renderError = (field: keyof AddInspoFormData) => {
    const error = getError(field);
    return (
      error && (
        <p
          id={`add-inspo-${field}-error`}
          role="alert"
          className="m-0 text-caption text-danger"
        >
          {error}
        </p>
      )
    );
  };

  const describedBy = (field: keyof AddInspoFormData) =>
    getError(field)
      ? { "aria-describedby": `add-inspo-${field}-error`, "aria-invalid": true }
      : {};

  const { type, sourceUrl } = formik.values;
  const isFetchingTitle = Boolean(previewUrl) && linkPreview.isFetching;
  const isPreviewFallback = Boolean(
    previewUrl && preview && preview.isFallback
  );
  const sourceUrlLabelKey =
    type === InspoPieceType.VIDEO
      ? "videoUrlLabel"
      : type === InspoPieceType.LINK
        ? "sourceUrlLabel"
        : "sourceUrlOptional";

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="add-inspo-title"
      className="m-auto w-[min(440px,calc(100vw-32px))] rounded-xl border border-divider bg-row-hover p-5 text-text shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop:bg-black/60"
    >
      {isOpen && (
        <form
          onSubmit={formik.handleSubmit}
          noValidate
          className="flex flex-col gap-3"
        >
          <h2
            id="add-inspo-title"
            className="m-0 text-body font-semibold text-text-strong"
          >
            {translateText(["title"])}
          </h2>

          <fieldset className="m-0 flex gap-0.5 rounded-[9px] border border-border-strong bg-bg p-[3px]">
            <legend className="sr-only">{translateText(["typeLabel"])}</legend>
            {PIECE_TYPE_ORDER.map((option) => (
              <label
                key={option}
                className="flex min-h-8 flex-1 cursor-pointer items-center justify-center rounded-[7px] text-label text-text-muted has-checked:bg-accent-bg has-checked:text-text-strong has-focus-visible:outline-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="type"
                  value={option}
                  checked={type === option}
                  onChange={() => formik.setFieldValue("type", option)}
                  className="sr-only"
                />
                {typeText([option])}
              </label>
            ))}
          </fieldset>

          <label
            htmlFor="add-inspo-title-field"
            className="text-caption text-text-muted"
          >
            {translateText(["titleLabel"])}
          </label>
          <input
            id="add-inspo-title-field"
            name="title"
            type="text"
            autoFocus
            autoComplete="off"
            placeholder={
              isHttpUrl(sourceUrl) ? translateText(["titleFromLink"]) : ""
            }
            value={formik.values.title}
            onChange={formik.handleChange}
            className={FIELD_CLASS}
            {...describedBy("title")}
          />
          {renderError("title")}
          <p
            role="status"
            className="m-0 min-h-0 text-caption text-text-faint empty:hidden"
          >
            {isFetchingTitle && translateText(["fetchingTitle"])}
            {!isFetchingTitle &&
              isPreviewFallback &&
              translateText(["titleFallback"])}
          </p>

          {type === InspoPieceType.ARTICLE && (
            <>
              <label
                htmlFor="add-inspo-excerpt"
                className="text-caption text-text-muted"
              >
                {translateText(["excerptLabel"])}
              </label>
              <textarea
                id="add-inspo-excerpt"
                name="excerpt"
                rows={4}
                value={formik.values.excerpt}
                onChange={formik.handleChange}
                className={`${FIELD_CLASS} resize-y py-2 leading-normal`}
                {...describedBy("excerpt")}
              />
              {renderError("excerpt")}
            </>
          )}

          {type === InspoPieceType.IMAGE && (
            <>
              <label
                htmlFor="add-inspo-file"
                className="text-caption text-text-muted"
              >
                {translateText(["imageLabel"])}
              </label>
              <input
                id="add-inspo-file"
                name="file"
                type="file"
                accept={IMAGE_MIME_TYPES.join(",")}
                onChange={handleFileChange}
                className="text-label text-text-soft file:mr-3 file:min-h-8 file:rounded-lg file:border file:border-divider file:bg-transparent file:px-3 file:text-text-soft"
                {...describedBy("file")}
              />
              <p className="m-0 text-caption text-text-faint">
                {translateText(["imageHint"])}
              </p>
              {renderError("file")}
            </>
          )}

          <label
            htmlFor="add-inspo-url"
            className="text-caption text-text-muted"
          >
            {translateText([sourceUrlLabelKey])}
          </label>
          <input
            id="add-inspo-url"
            name="sourceUrl"
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://"
            value={sourceUrl}
            onChange={handleUrlChange}
            onBlur={handleUrlBlur}
            className={FIELD_CLASS}
            {...describedBy("sourceUrl")}
          />
          {renderError("sourceUrl")}

          <a
            href={ROUTES.BOOKMARKLET}
            target="_blank"
            rel="noopener"
            className="self-start text-caption text-accent"
          >
            {translateText(["bookmarklet"])}
            <span className="sr-only"> {translateText(["opensInNewTab"])}</span>
          </a>

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-9 rounded-lg border border-divider bg-transparent px-3.5 text-label text-text-soft"
            >
              {translateText(["cancel"])}
            </button>
            <button
              type="submit"
              disabled={createPiece.isPending}
              className="min-h-9 rounded-lg border-none bg-primary px-3.5 text-label font-medium text-white disabled:opacity-60"
            >
              {translateText(["add"])}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
};

export default AddInspoDialog;
