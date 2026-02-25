import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Modal,
} from "react-native";
import Toast from "react-native-toast-message";
import axios from "axios";
import { fetchUserProfile } from "../../api/userProfile";
import base_url from "../../base_url";
import { t } from "../../Language/translation/translatelang";
import { getGSTNumber, verifyGSTNumber } from "../../api/GSTVerify";

const GSTModal = ({ visible, onClose, userId, navigation, colors }) => {
  const [gstin, setGstin] = useState(null);
  const [inputGstin, setInputGstin] = useState("");
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (visible && userId) {
      getUserGSTNumber();
    }
  }, [visible, userId]);

  const getUserGSTNumber = async () => {
    try {
      setLoading(true);
      const response = await getGSTNumber(userId);
      console.log("GSTIN Response:", response);
      const gstValue = response?.gstNumber;
      setGstin(gstValue);

      if (!gstValue) setInputGstin("");
    } catch (err) {
      console.error("Error fetching GSTIN:", err);
      Toast.show({
        type: "error",
        text1: t("Failed to fetch GST"),
        text2: t("Something went wrong."),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyGstin = async () => {
    if (!inputGstin.trim()) {
      Toast.show({ type: "error", text1: t("GSTIN Required") });
      return;
    }

    try {
      setVerifying(true);

      // const res = await axios.get(`${base_url}/api/gst/verify`, {
      //   params: { userId, gstin: inputGstin.trim() },
      // });
      const res = await verifyGSTNumber(userId, inputGstin.trim());

      // console.log("GSTIN Verification Response:", res);

      Toast.show({ type: "success", text1: t("GSTIN Verified Successfully") });

      setGstin(inputGstin.trim());
    } catch (error) {
      console.error("GSTIN Verification Error:", error);

      Toast.show({
        type: "error",
        text1: t("Verification Failed"),
        text2: error?.response?.data?.message || error.message,
      });
    } finally {
      setVerifying(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={{ zIndex: 999 }}>
        <Toast />
      </View>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            {t("GST Number")}
          </Text>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#6C63FF"
              style={{ marginTop: 20 }}
            />
          ) : gstin ? (
            <View style={[styles.verifiedBox, { borderColor: colors.border }]}>
              <Text style={[styles.verifiedLabel, { color: colors.text }]}>
                {t("Your registered GSTIN")}:
              </Text>
              <Text style={[styles.verifiedValue, { color: colors.text }]}>
                {gstin}
              </Text>
            </View>
          ) : (
            <View style={styles.content}>
              <TextInput
                placeholder={t("Enter your GST Number")}
                placeholderTextColor="#999"
                value={inputGstin}
                onChangeText={(text) => setInputGstin(text)}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.input,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
              />

              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: "#6C63FF" }]}
                onPress={handleVerifyGstin}
                disabled={verifying}
              >
                {verifying ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}> {t("Verify GST")}</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            onPress={onClose}
            style={{ marginTop: 20, alignSelf: "center" }}
          >
            <Text style={{ color: "#6C63FF", fontWeight: "600" }}>
              {t("Close")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default GSTModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#00000060",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  container: {
    width: "100%",
    borderRadius: 16,
    padding: 24,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },
  content: {
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  verifiedBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginTop: 8,
  },
  verifiedLabel: {
    fontSize: 14,
    marginBottom: 6,
    opacity: 0.7,
  },
  verifiedValue: {
    fontSize: 17,
    fontWeight: "600",
  },
});
