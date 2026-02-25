// src/Language/LanguageService.js
import axios from "axios";
import i18n from "../i18n/i18n.js";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LANGUAGE_KEY = "APP_LANGUAGE";

export const changeAppLanguage = async (code) => {
  try {
    await i18n.changeLanguage(code);
    await AsyncStorage.setItem(LANGUAGE_KEY, code);

    // const response = await axios.get(
    //   `https://threebapi-1067354145699.asia-south1.run.app/api/language/translated-data?lang=${code}`
    // );
  } catch (error) {
    console.error("Error changing language:", error);
  }
};

export const getStoredLanguage = async () => {
  try {
    const lang = await AsyncStorage.getItem(LANGUAGE_KEY);
    return lang;
  } catch (error) {
    console.error("Error getting stored language:", error);
    return null;
  }
};
