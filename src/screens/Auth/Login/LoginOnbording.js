import { useNavigation } from "@react-navigation/native";
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LottieView from "lottie-react-native";
import { t } from "../../../Language/translation/translatelang";

const { width, height } = Dimensions.get("window");

const isTablet = width >= 768;

const LoginOnboarding = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <View style={styles.topRightCircle} />

      <View style={styles.topContent}>
        <LottieView
          source={require("../../../../assets/animation/loginOnboarding.json")}
          autoPlay
          loop
          style={[
            styles.image,
            {
              width: isTablet ? width * 0.5 : width * 0.8,
              height: isTablet ? height * 0.3 : height * 0.38,
              marginBottom: isTablet ? height * 0.03 : height * 0.04,
            },
          ]}
        />

        <Text
          style={[
            styles.title,
            {
              fontSize: isTablet ? 32 : 24,
              marginBottom: isTablet ? height * 0.015 : height * 0.02,
            },
          ]}
        >
          {t("Discover Your Inventory here")}
        </Text>

        <Text
          style={[
            styles.subtitle,
            {
              fontSize: isTablet ? 18 : 14,
              marginBottom: isTablet ? height * 0.04 : height * 0.05,
              lineHeight: isTablet ? 24 : 20,
            },
          ]}
        >
          {t(
            "Explore all the existing inventory & products based on your interest."
          )}
        </Text>
      </View>

      <View style={styles.bottomButtons}>
        <TouchableOpacity
          style={[
            styles.loginButton,
            {
              width: isTablet ? width * 0.8 : width * 0.88,
              paddingVertical: isTablet ? 15 : 12,
              borderRadius: isTablet ? 20 : 25,
            },
          ]}
          onPress={() => navigation.navigate("login")}
        >
          <Text
            style={[
              styles.loginText,
              {
                fontSize: isTablet ? 16 : 18,
              },
            ]}
          >
            {t("Login")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("userregister")}>
          <Text
            style={[
              styles.registerText,
              {
                fontSize: isTablet ? 14 : 16,
              },
            ]}
          >
            {t("Create new account")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginOnboarding;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: Platform.OS === "android" ? height * 0.06 : height * 0.04,
    paddingHorizontal: width * 0.05,
    justifyContent: "space-between",
  },
  topContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomButtons: {
    alignItems: "center",
    marginBottom: height * 0.04,
  },
  image: {
    resizeMode: "contain",
  },
  title: {
    fontWeight: "600",
    color: "#6C63FF",
    textAlign: "center",
  },
  subtitle: {
    color: "#555",
    textAlign: "center",
  },
  loginButton: {
    backgroundColor: "#6C63FF",
    alignItems: "center",
    marginBottom: height * 0.02,
  },
  loginText: {
    color: "#fff",
    fontWeight: "600",
  },
  registerText: {
    color: "#6C63FF",
    fontWeight: "500",
  },
  topRightCircle: {
    position: "absolute",
    top: 0,
    right: 0,
    width: "80%",
    height: "32%",
    borderBottomLeftRadius: 9999,
    backgroundColor: "#F8F9FF",
    zIndex: 0,
  },
});
