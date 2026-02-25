import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { registerUser } from "../../../api/auth/useAuth";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import base_url from "../../../base_url";
const { width, height } = Dimensions.get("window");
import { t } from "../../../Language/translation/translatelang";

const isTablet = () => {
  const aspectRatio = height / width;
  return width >= 768 && aspectRatio <= 1.6;
};

const UserRegister = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const tablet = isTablet();
  const [loading, setLoading] = useState(false);

  const prefilledNumber = route?.params?.number || "";

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    number: prefilledNumber,
  });

  const handleChange = (field, value) => {
    if (field === "number") {
      value = value.replace(/[^0-9]/g, "").slice(0, 10);
    }
    setUserData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    setLoading(true);

    const { name, number, email } = userData;

    if (!name || !email || !number) {
      setLoading(false);
      Toast.show({
        type: "error",
        text1: t("Validation Error"),
        text2: t("All fields are required."),
      });
      return;
    }

    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(name)) {
      setLoading(false);
      Toast.show({
        type: "error",
        text1: t("Invalid Name"),
        text2: t("Name should contain only letters and spaces."),
      });
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(email)) {
      setLoading(false);
      Toast.show({
        type: "error",
        text1: t("Invalid Email"),
        text2: t("Please enter a valid Gmail address."),
      });
      return;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(number)) {
      setLoading(false);
      Toast.show({
        type: "error",
        text1: t("Invalid Phone Number"),
        text2: t("Phone number must be exactly 10 digits."),
      });
      return;
    }

    try {
      const otpResponse = await requestOtp(number);
      console.log("OTP Response:", otpResponse);

      if (!otpResponse.status) {
        setLoading(false);
        Toast.show({
          type: "error",
          text1: t("OTP Error"),
          text2: otpResponse.message || t("Number is not registered."),
        });
        return;
      }

      Toast.show({
        type: "success",
        text1: t("OTP Sent"),
        text2: otpResponse.message || t("Check your phone for the OTP."),
      });

      navigation.navigate("otp", {
        name,
        email,
        number,
        sessionId: otpResponse.sessionId,
      });
    } catch (error) {
      console.error(error);
      Toast.show({
        type: "error",
        text1: t("OTP Failed"),
        text2: error.message || t("Something went wrong."),
      });
    } finally {
      setLoading(false);
    }
  };

  const requestOtp = async (number) => {
    const response = await fetch(`${base_url}/api/auth/send-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ number }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send OTP");
    }

    return data;
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: "#fff" }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1, backgroundColor: "#fff" }}>
            <View
              style={[
                styles.header,
                {
                  paddingTop: insets.top + hp("1.5%"),
                  paddingBottom: hp("1.5%"),
                },
              ]}
            >
              {/* <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity> */}

              <View
                style={[
                  styles.topRightCircle,
                  {
                    width: tablet ? hp("36%") : hp("28%"),
                    height: tablet ? hp("36%") : hp("28%"),
                  },
                ]}
              />
              <View
                style={[
                  styles.topRightLine,
                  {
                    width: tablet ? hp("45%") : hp("35%"),
                    height: tablet ? hp("45%") : hp("35%"),
                  },
                ]}
              />
            </View>

            <View style={styles.centerContainer}>
              <Text style={styles.title}>{t("Create Account")}</Text>
              <Text style={styles.subtitle}>
                {t("Create Your New Account Here!")}
              </Text>

              <TextInput
                placeholder={t("Enter your name")}
                placeholderTextColor="#999"
                style={styles.input}
                value={userData.name}
                onChangeText={(text) => handleChange("name", text)}
              />

              <TextInput
                placeholder={t("Enter your email")}
                keyboardType="email-address"
                placeholderTextColor="#999"
                style={styles.input}
                value={userData.email}
                onChangeText={(text) => handleChange("email", text)}
              />

              <TextInput
                placeholder={t("Enter Your Phone Number")}
                keyboardType="phone-pad"
                placeholderTextColor="#999"
                style={[styles.input]}
                value={userData.number}
                maxLength={10}
                onChangeText={(text) => handleChange("number", text)}
                editable={!prefilledNumber}
              />

              <TouchableOpacity
                style={styles.button}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>{t("Get OTP")}</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate("login")}>
                <Text style={styles.bottomText}>
                  {t("Already Have an Account")}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.toastWrapper}>
              <Toast />
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </View>
  );
};

export default UserRegister;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  // header: {
  //   width: "100%",
  //   backgroundColor: "#fff",
  //   paddingHorizontal: wp("5%"),
  //   justifyContent: "center",
  //   zIndex: 1,
  // },
  topRightCircle: {
    position: "absolute",
    top: 0,
    right: 0,
    borderBottomLeftRadius: hp("100%"),
    backgroundColor: "#F8F9FF",
  },
  topRightLine: {
    position: "absolute",
    top: 0,
    right: 0,
    borderBottomLeftRadius: hp("100%"),
    borderWidth: 2,
    borderColor: "#F8F9FF",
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
  },
  input: {
    width: "100%",
    height: isTablet ? 62 : 48,
    borderWidth: 1.5,
    borderColor: "#6C63FF",
    backgroundColor: "#F1F4FF",
    paddingHorizontal: 16,
    borderRadius: 25,
    marginBottom: 20,
    fontSize: 14,
    color: "#000",
  },
  button: {
    width: "100%",
    backgroundColor: "#6C63FF",
    paddingVertical: isTablet ? 16 : 14,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  bottomText: {
    color: "#000",
    fontSize: 13,
    fontWeight: "400",
    textAlign: "center",
    marginTop: 2,
  },
  toastWrapper: {
    position: "absolute",
    top: 20,
    right: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
  },
});
