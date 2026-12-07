import * as Yup from "yup";

import { TranslateText } from "~community/common/hooks/useTranslator";
import { MAX_PROJECT_NAME_LENGTH } from "~community/project/constants/projectConstants";

export const projectNameValidation = (translateText: TranslateText) =>
  Yup.object({
    name: Yup.string()
      .trim()
      .required(translateText(["nameRequired"]))
      .max(
        MAX_PROJECT_NAME_LENGTH,
        translateText(["nameTooLong"], { max: MAX_PROJECT_NAME_LENGTH })
      )
  });
