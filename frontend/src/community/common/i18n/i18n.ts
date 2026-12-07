import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import commonModule from "~community/common/assets/languages/english/commonModule.json";
import workspaceModule from "~community/common/assets/languages/english/workspaceModule.json";

i18n.use(initReactI18next).init({
  lng: "en",
  resources: {
    en: {
      translation: { commonModule, workspaceModule }
    }
  },
  interpolation: { escapeValue: false }
});

export default i18n;
