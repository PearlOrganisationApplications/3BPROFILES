import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform,
  Alert,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loginUser } from "../../../api/auth/useAuth";
import { Keyboard } from "react-native";
import Toast from "react-native-toast-message";
import { t } from "../../../Language/translation/translatelang";

const { width, height } = Dimensions.get("window");

const isTablet = width >= 768;

const UserLogin = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);

  const isEmail = (value) => /\S+@\S+\.\S+/.test(value.trim());
  const isPhoneNumber = (value) =>
    /^(\+?\d{1,3}[- ]?)?\d{10}$/.test(value.trim());

  const handleChange = (text) => {
    const digitsOnly = text.replace(/\D/g, "");
    if (/^\d*$/.test(text)) {
      if (digitsOnly.length <= 10) {
        setIdentifier(text);
      }
    } else {
      setIdentifier(text);
    }
  };

  const handleLogin = async () => {
    const trimmedIdentifier = identifier.trim();

    let email = null;
    let number = null;

    if (isEmail(trimmedIdentifier)) {
      email = trimmedIdentifier;
    } else if (isPhoneNumber(trimmedIdentifier)) {
      number = trimmedIdentifier;
    } else {
      Toast.show({
        type: "error",
        text1: "Invalid Email or Mobile Number",
        text2: "Please enter a valid email address or a number.",
        visibilityTime: 3000,
      });
      return;
    }

    try {
      setLoading(true);
      const res = await loginUser({ number });
      console.log("Login Response: ", res);

      // clear input
      setIdentifier("");

      Toast.show({
        type: "success",
        text1: t("Login Successfully"),
        text2: t("Redirecting to OTP"),
        visibilityTime: 2500,
      });

      setTimeout(() => {
        navigation.navigate("VerifyLoginOTP", {
          number,
          sessionId: res.sessionId,
          userId: res.userId,
        });
      }, 2000);
    } catch (error) {
      console.error("Login Error: ", error);

      Toast.show({
        type: "error",
        text1: "Login Failed",
        text2: error.message || "Something went wrong. Please try again.",
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const inputHeight = width > 768 ? 62 : 52;
  const buttonPaddingVertical = width > 768 ? 12 : 10;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + 20,
              paddingBottom: 20,
            },
          ]}
        >
          {/* <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={32} color="#000" />
          </TouchableOpacity> */}
          <View style={styles.topRightCircle} />
          <View style={styles.topRightLine} />
        </View>

        <View
          style={[
            styles.centerContainer,
            isTablet && {
              justifyContent: "center",
            },
          ]}
        >
          <Text style={styles.title}>{t("login here")}</Text>

          <Text style={styles.subtitle}>{t("welcome")}</Text>

          <TextInput
            placeholder={t("Enter Email or Phone Number")}
            keyboardType={Platform.OS === "ios" ? "email-address" : "default"}
            placeholderTextColor="#999"
            style={[
              styles.input,
              {
                height: isTablet ? 68 : 52,
                fontSize: isTablet ? 18 : 16,
              },
            ]}
            value={identifier}
            onChangeText={handleChange}
          />

          <TouchableOpacity
            style={[
              styles.button,
              {
                paddingVertical: buttonPaddingVertical,
                backgroundColor: "#6C63FF",
              },
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text
                style={[styles.buttonText, { fontSize: isTablet ? 26 : 20 }]}
              >
                {t("Login")}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("userregister")}>
            <Text style={[styles.bottomText, { fontSize: isTablet ? 22 : 16 }]}>
              {t("Create new account")}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.toastWrapper}>
          <Toast />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default UserLogin;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    width: "100%",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    justifyContent: "center",
    zIndex: 1,
  },

  centerContainer: {
    flex: 1,
    paddingHorizontal: 24,
    marginTop: 170,
  },

  title: {
    fontWeight: "600",
    color: "#6C63FF",
    marginBottom: 6,
    fontSize: 36,
  },

  subtitle: {
    fontWeight: "400",
    color: "#000",
    marginBottom: 20,
    fontSize: 18,
  },

  input: {
    width: "100%",
    borderWidth: 1.5,
    borderColor: "#6C63FF",
    backgroundColor: "#F1F4FF",
    borderRadius: 30,
    paddingHorizontal: 20,
    marginBottom: 24,
    color: "#000",
  },

  button: {
    width: "100%",
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 20,
  },

  bottomText: {
    color: "#000",
    fontWeight: "400",
    textAlign: "center",
    marginTop: 6,
    fontSize: 16,
  },

  topRightCircle: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 140,
    height: 140,
    borderBottomLeftRadius: 9999,
    backgroundColor: "#F8F9FF",
    zIndex: 0,
  },
  topRightLine: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 180,
    height: 180,
    borderBottomLeftRadius: 9999,
    borderWidth: 2,
    borderColor: "#F8F9FF",
  },
  toastWrapper: {
    position: "absolute",
    top: 10,
    right: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
  },
});
