import React, { useState } from "react";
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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import Toast from "react-native-toast-message";
import { t } from "../../../Language/translation/translatelang";

const { width, height } = Dimensions.get("window");
const isTablet = () => width >= 768 && height / width <= 1.6;

const MobileNumberInputScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const tablet = isTablet();

  const [number, setNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const requestOtp = async (number) => {
    const response = await fetch(
      "https://threebappbackend.onrender.com/api/auth/send-otp",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ number }),
      }
    );
    if (!response.ok) throw new Error("Failed to send OTP");
    return await response.json(); // will contain { message, sessionId }
  };

  const handleSendOtp = async () => {
    const cleanedNumber = number.replace(/[^0-9]/g, "").slice(0, 10);

    if (!cleanedNumber || cleanedNumber.length !== 10) {
      Toast.show({
        type: "error",
        text1: "Invalid Number",
        text2: "Enter a valid 10-digit mobile number.",
      });
      return;
    }

    try {
      setLoading(true);
      const res = await requestOtp(cleanedNumber);
      Toast.show({
        type: "success",
        text1: "OTP Sent",
      });
      navigation.navigate("otp", {
        number: cleanedNumber,
        sessionId: res.sessionId,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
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
            placeholder={t("Enter Your Phone Number")}
            keyboardType="phone-pad"
            placeholderTextColor="#999"
            style={styles.input}
            value={number}
            maxLength={10}
            onChangeText={(text) =>
              setNumber(text.replace(/[^0-9]/g, "").slice(0, 10))
            }
          />

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.6 }]}
            onPress={handleSendOtp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Get OTP</Text>
            )}
          </TouchableOpacity>
        </View>

        <Toast />
      </View>
    </TouchableWithoutFeedback>
  );
};

export default MobileNumberInputScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    width: "100%",
    backgroundColor: "#fff",
    paddingHorizontal: wp("5%"),
    justifyContent: "center",
    zIndex: 1,
  },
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
});
