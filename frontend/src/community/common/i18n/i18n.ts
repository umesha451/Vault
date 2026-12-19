import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import articleModule from "~community/common/assets/languages/english/articleModule.json";
import authModule from "~community/common/assets/languages/english/authModule.json";
import commentModule from "~community/common/assets/languages/english/commentModule.json";
import commonModule from "~community/common/assets/languages/english/commonModule.json";
import inspoModule from "~community/common/assets/languages/english/inspoModule.json";
import projectModule from "~community/common/assets/languages/english/projectModule.json";
import readabilityModule from "~community/common/assets/languages/english/readabilityModule.json";
import workspaceModule from "~community/common/assets/languages/english/workspaceModule.json";

i18n.use(initReactI18next).init({
  lng: "en",
  resources: {
    en: {
      translation: {
        commonModule,
        authModule,
        workspaceModule,
        projectModule,
        articleModule,
        readabilityModule,
        inspoModule,
        commentModule
      }
    }
  },
  interpolation: { escapeValue: false }
});

export default i18n;
