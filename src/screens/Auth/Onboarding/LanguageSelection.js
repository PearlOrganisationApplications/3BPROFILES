import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ImageBackground,
} from "react-native";
import Ionicon from "react-native-vector-icons/Ionicons";

const { width } = Dimensions.get("window");
const bgImage = require("../../../../assets/images/Common/bg-image.png");

export default function LanguageSelectionScreen() {
  const [selectedLang, setSelectedLang] = useState("HI");
  const navigation = useNavigation();

  return (
    <ImageBackground
      source={bgImage}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.card}>
        <Text style={styles.title}>Choose Language</Text>

        <Text style={styles.icon}>
          <Ionicon name="language-outline" size={28} color={"#6C63FF"} />
        </Text>

        <View style={styles.langOptions}>
          <TouchableOpacity
            style={[
              styles.langButton,
              selectedLang === "HI" && styles.selectedLangButton,
            ]}
            onPress={() => setSelectedLang("HI")}
          >
            <Text
              style={[
                styles.langText,
                selectedLang === "HI" && styles.selectedLangText,
              ]}
            >
              HI
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.langButton,
              selectedLang === "EN" && styles.selectedLangButton,
            ]}
            onPress={() => setSelectedLang("EN")}
          >
            <Text
              style={[
                styles.langText,
                selectedLang === "EN" && styles.selectedLangText,
              ]}
            >
              EN
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.proceedButton}
          onPress={() => navigation.navigate("onboarding")}
        >
          <Text style={styles.proceedText}>Proceed</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: width * 0.8,
    backgroundColor: "white",
    borderRadius: 15,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: "center",
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontFamily: "Poppins",
    fontWeight: "700",
    marginBottom: 10,
  },
  icon: {
    fontSize: 24,
    marginBottom: 20,
  },
  langOptions: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 30,
  },
  langButton: {
    borderWidth: 2,
    borderColor: "#ccc",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  selectedLangButton: {
    borderColor: "#6C63FF",
    backgroundColor: "#E8E7FF",
  },
  langText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#aaa",
  },
  selectedLangText: {
    color: "#6C63FF",
  },
  proceedButton: {
    backgroundColor: "#6C63FF",
    width: "100%",
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: "center",
  },
  proceedText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
