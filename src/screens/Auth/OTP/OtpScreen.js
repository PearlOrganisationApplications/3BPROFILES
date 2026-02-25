import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { registerUser } from "../../../api/auth/useAuth";
import base_url from "../../../base_url";
import { t } from "../../../Language/translation/translatelang";
import { registerForPushNotificationsAsync } from "../../../../notifications.js";

const { width, height } = Dimensions.get("window");

const isTablet = () => {
  const aspectRatio = height / width;
  return width >= 768 && aspectRatio <= 1.6;
};

const OtpScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const tablet = isTablet();
  const { number, sessionId, name, email } = route.params || {};
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const inputRefs = Array.from({ length: 6 }, () => useRef(null));

  const handleChange = (value, index) => {
    if (/^\d$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (index < inputRefs.length - 1) inputRefs[index + 1].current.focus();
    } else if (value === "") {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && otp[index] === "") {
      if (index > 0) inputRefs[index - 1].current.focus();
    }
  };

const handleSubmit = async () => {
  const enteredOtp = otp.join("");
  if (enteredOtp.length < 6) {
    Toast.show({
      type: "error",
      text1: t("Incomplete OTP"),
      text2: t("Please enter all 6 digits."),
    });
    return;
  }

  setLoading(true);
  try {
    // --- UPDATED PAYLOAD (Adding 'number' here) ---
    const verifyOtpPayload = {
      email: email,
      otp: enteredOtp,
      number: number,    // Backend ko 'number' bhi chahiye
      sessionId: sessionId,
    };

    console.log("--- Sending to Verify OTP API ---", verifyOtpPayload);

    // 1. Verify OTP API
    const otpResponse = await axios.post(
      `${base_url}/api/auth/verify-otp`, 
      verifyOtpPayload
    );

    console.log("Verify Now Click Response:", otpResponse.data); 
    
    const { status, message } = otpResponse.data;

    if (status !== true) {
      Toast.show({
        type: "error",
        text1: t("OTP Verification Failed"),
        text2: t(message || "Invalid or expired OTP."),
      });
      setLoading(false);
      return;
    }

    Toast.show({
      type: "success",
      text1: t("OTP Verified"),
      text2: t("Proceeding with registration..."),
    });

    // FCM Token logic
    const token = await registerForPushNotificationsAsync();
    console.log("FCM Push Token during register: ", token);

    // 2. Register User API
    const res = await registerUser(name, number, email, token);
    console.log("Registration Response: ", res);

    if (res?.status === 200 || res?.user) {
      await AsyncStorage.setItem("userInfo", JSON.stringify(res.user));
      Toast.show({
        type: "success",
        text1: t("Registration Successful"),
      });

      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: "bottomTab" }],
        });
      }, 1500);
    } else {
      Toast.show({
        type: "error",
        text1: t("Signup Failed"),
        text2: t(res?.message || "Could not complete registration."),
      });
    }
  } catch (error) {
    // Yahan console log check karein agar abhi bhi error aaye
    console.log("Final Error Detail:", error?.response?.data || error);

    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      "Something went wrong. Please try again.";

    Toast.show({
      type: "error",
      text1: t("Registration Failed"),
      text2: errorMessage,
    });
  } finally {
    setLoading(false);
  }
};

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <View style={styles.toastWrapper}>
          <Toast visibilityTime={3000} />
        </View>

        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + hp("1.5%"),
              paddingBottom: hp("1.5%"),
            },
          ]}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.topRightCircle} />
        <View style={styles.topRightLine} />

        <View style={styles.centerContainer}>
          <Text style={styles.title}>{t("Enter OTP")}</Text>
          <Text style={styles.subtitle}>
            {t("We’ve sent an OTP to")} +91-{number}.{" "}
            {t("Please enter it to continue.")}
          </Text>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={inputRefs[index]}
                value={digit}
                onChangeText={(value) => handleChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                maxLength={1}
                keyboardType="number-pad"
                style={styles.otpBox}
                textAlign="center"
              />
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{t("Verify Now")}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default OtpScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  toastWrapper: {
    position: "absolute",
    top: hp("4%"),
    right: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
  },
  header: {
    width: "100%",
    backgroundColor: "#fff",
    paddingHorizontal: wp("5%"),
    justifyContent: "center",
    zIndex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: wp("6%"),
    zIndex: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    color: "#6C63FF",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "400",
    color: "#000",
    marginBottom: 24,
    lineHeight: 24,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: width > 768 ? "space-around" : "space-between",
    marginBottom: hp("5%"),
  },
  otpBox: {
    borderWidth: 1.5,
    borderColor: "#6C63FF",
    borderRadius: hp("2.5%"),
    backgroundColor: "#F1F4FF",
    color: "#000",
    fontSize: hp("2.2%"),
    height: hp("6%"),
    width: hp("6%"),
  },
  button: {
    backgroundColor: "#6C63FF",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp("1.8%"),
    borderRadius: 25,
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  topRightCircle: {
    position: "absolute",
    top: 0,
    right: 0,
    width: hp("30%"),
    height: hp("32%"),
    borderBottomLeftRadius: hp("100%"),
    backgroundColor: "#F8F9FF",
    zIndex: 1,
  },
  topRightLine: {
    position: "absolute",
    top: 0,
    right: 0,
    width: hp("38%"),
    height: hp("38%"),
    borderBottomLeftRadius: hp("100%"),
    borderWidth: 2,
    borderColor: "#F8F9FF",
    zIndex: 0,
  },
});
