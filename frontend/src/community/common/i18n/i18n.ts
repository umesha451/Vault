import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import articleModule from "~community/common/assets/languages/english/articleModule.json";
import commonModule from "~community/common/assets/languages/english/commonModule.json";
import projectModule from "~community/common/assets/languages/english/projectModule.json";
import workspaceModule from "~community/common/assets/languages/english/workspaceModule.json";

i18n.use(initReactI18next).init({
  lng: "en",
  resources: {
    en: {
      translation: {
        commonModule,
        workspaceModule,
        projectModule,
        articleModule
      }
    }
  },
  interpolation: { escapeValue: false }
});

export default i18n;
