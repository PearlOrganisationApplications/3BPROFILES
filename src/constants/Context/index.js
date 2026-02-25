import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(false);

  // Load theme preference from AsyncStorage on mount
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem("darkMode");
        if (savedTheme !== null) {
          setDarkMode(JSON.parse(savedTheme));
        }
      } catch (error) {
        console.error("Failed to load theme:", error);
      }
    };
    loadTheme();
  }, []);

  // Save theme preference whenever it changes
  useEffect(() => {
    const saveTheme = async () => {
      try {
        await AsyncStorage.setItem("darkMode", JSON.stringify(darkMode));
      } catch (error) {
        console.error("Failed to save theme:", error);
      }
    };
    saveTheme();
  }, [darkMode]);

  const toggleTheme = () => setDarkMode((prev) => !prev);

  const theme = {
    darkMode,
    toggleTheme,
    colors: {
      background: darkMode ? "#111" : "#fff",
      text: darkMode ? "#fff" : "#2A2A2A",
      dot: darkMode ? "#666" : "#999",
      activeDot: "#6C63FF",
      buttonBackground: "#6C63FF",
      buttonText: darkMode ? "#fff" : "#222",
      card: darkMode ? "#222" : "#fff",
      // modal: darkMode ? "#333" : "rgb(241, 241, 241)",
      modal: darkMode ? "#333" : "#E5EBFC",
      input: darkMode ? "#444" : "#F4F4FF",
      backgroundColor: darkMode
        ? "rgba(247, 247, 247, 0.11)"
        : "rgba(0, 0, 0, 0.07)",
    },
  };

  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
};
