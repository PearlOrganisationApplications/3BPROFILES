// ProfileCreatedScreen.js
import React, { useEffect } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import LottieView from "lottie-react-native";
import { useNavigation } from "@react-navigation/native";

const { width, height } = Dimensions.get("window");

const isTablet = width >= 768;

export default function SuccessfulScreen() {
  const navigation = useNavigation();
  useEffect(() => {
    setTimeout(() => {
      navigation.navigate("bottomTab");
    }, 2000);
  });

  return (
    <View style={styles.container}>
      <LottieView
        source={require("../../../../assets/animation/successful.json")}
        autoPlay
        loop={true}
        style={styles.lottie}
      />
      <Text style={styles.title}>Profile Created!</Text>
      <Text style={styles.subtitle}>
        Congratulations, your details have been verified. You can start using
        the app.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: isTablet ? 40 : 20,
  },
  lottie: {
    width: isTablet ? width * 0.6 : width * 0.99,
    height: isTablet ? height * 0.4 : height * 0.4,
  },
  title: {
    fontSize: isTablet ? 28 : 24,
    fontWeight: "bold",
    color: "#090F47",
    textAlign: "center",
  },
  subtitle: {
    fontSize: isTablet ? 18 : 16,
    color: "#B0B0B0",
    marginTop: 10,
    textAlign: "center",
    lineHeight: isTablet ? 24 : 20,
  },
});
