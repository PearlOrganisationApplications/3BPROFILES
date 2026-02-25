// src/Language/i18n/i18n.js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";

import en from "../locales/en.json";
import hi from "../locales/hi.json";
import te from "../locales/te.json";
import bn from "../locales/bn.json";
import as from "../locales/as.json";
import gu from "../locales/gu.json";
import kn from "../locales/kn.json";
import ml from "../locales/ml.json";
import mr from "../locales/mr.json";
import or from "../locales/or.json";
import pa from "../locales/pa.json";
import ta from "../locales/ta.json";
import ur from "../locales/ur.json";

const LANGUAGE_KEY = "APP_LANGUAGE";

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  te: { translation: te },
  bn: { translation: bn },
  as: { translation: as },
  gu: { translation: gu },
  kn: { translation: kn },
  ml: { translation: ml },
  mr: { translation: mr },
  or: { translation: or },
  ta: { translation: ta },
  ur: { translation: ur },
  pa: { translation: pa },
};

const getInitialLanguage = async () => {
  try {
    const lang = await AsyncStorage.getItem(LANGUAGE_KEY);
    return lang || "en";
  } catch {
    return "en";
  }
};

i18n.use(initReactI18next).init({
  compatibilityJSON: "v3",
  fallbackLng: "en",
  resources,
  lng: "en", // will be overwritten manually
  interpolation: {
    escapeValue: false,
  },
});

// Set stored language after init
getInitialLanguage().then((lng) => {
  i18n.changeLanguage(lng);
});

export default i18n;
