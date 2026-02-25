import LottieView from "lottie-react-native";
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import NetInfo from "@react-native-community/netinfo";

export default function NoInternetScreen({ onReconnect }) {
  const [checking, setChecking] = useState(false);

  const handleRetry = async () => {
    setChecking(true);
    const state = await NetInfo.fetch();
    setChecking(false);

    if (state.isConnected) {
      onReconnect();
    } else {
      alert("Still no internet connection. Try again in a moment.");
    }
  };

  return (
    <View style={styles.container}>
      <LottieView
        source={require("./assets/animation/noconnection.json")}
        autoPlay
        loop
        style={{ width: 280, height: 280 }}
      />

      <Text style={styles.title}>No Internet Connection</Text>
      <Text style={styles.subtitle}>
        Please check your network and try again.
      </Text>

      <TouchableOpacity
        style={[styles.button, checking && { opacity: 0.6 }]}
        onPress={handleRetry}
        disabled={checking}
      >
        {checking ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Retry</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginVertical: 10,
  },
  subtitle: {
    color: "#555",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#6C63FF",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
  },
});
