import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from "react-native";

import { useForm, Controller } from "react-hook-form";
import { Ionicons, Feather } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchUserProfile } from "../../../../../api/userProfile";
import { createShippingAddress } from "../../../../../api/shippingAddress/createShippingAddress";
import Toast from "react-native-toast-message";
import { ThemeContext } from "../../../../../constants/Context";
import { t } from "../../../../../Language/translation/translatelang";
import AlertModal from "../../../../../Elements/Modal/Alert";

const { width, height } = Dimensions.get("window");
const isSmallScreen = height < 700;

export default function ManualAddressFormComponent({
  onClose,
  location,
  detailedAddress,
}) {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  const [addressType, setAddressType] = useState("Home");
  const [userId, setUserId] = useState(null);
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const storedInfo = await AsyncStorage.getItem("userInfo");
        if (!storedInfo) return;

        const parsedInfo = JSON.parse(storedInfo);
        const id = parsedInfo?._id || parsedInfo?.user?._id;
        setUserId(id);

        if (id) {
          const profile = await fetchUserProfile(id);
          const userName = profile.user?.name || "";
          const userPhone = profile.user?.number || "";

          setValue("name", userName);
          setValue("phone", userPhone);
          setValue("detailedAddress", detailedAddress || "");
        }
      } catch (error) {
        Alert.alert("Error", error?.message || "Failed to load user info");
      }
    };

    loadUserInfo();
  }, [detailedAddress]);

  const onSubmit = async (formData) => {
    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        detailedAddress: formData.detailedAddress,
        // location,
        addressType,
      };

      const response = await createShippingAddress(userId, payload);

      Toast.show({
        type: "success",
        text1: "Address Added Successfully",
        visibilityTime: 2500,
      });

      Alert.alert("Sucess", "Address Added Successfully");

      console.log("Shipping Address Response 📦: ", response);
      onClose();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Something went wrong. Please try again!",
        visibilityTime: 2500,
      });
      // console.log("Shipping Address Error ❌: ", error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <View
        style={[
          styles.sheetContainer,
          isSmallScreen && styles.fullScreen,
          { backgroundColor: colors.card },
        ]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.headerRow}>
            <Feather name="map" size={18} color={colors.text} />
            <Text style={[styles.headerText, { color: colors.text }]}>
              {t("Full Address")}
            </Text>
          </View>

          <Text style={[styles.locationText, { color: colors.text }]}>
            {t("Enter your complete address")}
          </Text>

          {/* Name */}
          <Text
            style={[
              [styles.label, { color: colors.text }],
              { color: colors.text },
            ]}
          >
            {t("Name")}
          </Text>
          <Controller
            name="name"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                placeholderTextColor="#999"
                style={[
                  styles.input,
                  { backgroundColor: colors.modal, color: colors.text },
                ]}
                placeholder="John Doe"
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          {/* Phone */}
          <Text style={[styles.label, { color: colors.text }]}>
            {t("Phone")}
          </Text>
          <Controller
            name="phone"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.modal, color: colors.text },
                ]}
                placeholder="+91 90000 00000"
                keyboardType="phone-pad"
                placeholderTextColor="#999"
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          {/* Address */}
          <Text style={[styles.label, { color: colors.text }]}>
            {t("Address")}
          </Text>
          <Controller
            name="detailedAddress"
            control={control}
            rules={{ required: true }}
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.modal, color: colors.text },
                ]}
                placeholder="Flat No, Street, Area"
                placeholderTextColor="#999"
                onChangeText={onChange}
                value={value}
              />
            )}
          />

          {/* Address Type */}
          <View style={{ marginTop: 16 }}>
            <Text style={[styles.label, { color: colors.text }]}>
              {t("Address Type")}
            </Text>
            <View
              style={[styles.pickerWrapper, { backgroundColor: colors.modal }]}
            >
              <Picker
                selectedValue={addressType}
                onValueChange={(itemValue) => setAddressType(itemValue)}
                style={
                  Platform.OS === "ios"
                    ? styles.pickerIOS
                    : [styles.picker, { color: colors.text }]
                }
              >
                <Picker.Item label={t("Home")} value="Home" />
                <Picker.Item label={t("Work")} value="Work" />
                <Picker.Item label={t("Custom")} value="Custom" />
              </Picker>
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            onPress={handleSubmit(onSubmit)}
            style={styles.saveBtn}
          >
            <Text style={styles.saveText}>{t("Save")}</Text>
          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity
            onPress={() => setShowDiscardModal(true)}
            style={styles.cancelBtn}
          >
            <Text style={styles.cancelText}>{t("Cancel")}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
      <AlertModal
        visible={showDiscardModal}
        titleKey="discard_title"
        messageKey="discard_message"
        onCancel={() => setShowDiscardModal(false)}
        onConfirm={() => {
          setShowDiscardModal(false);
          onClose();
        }}
      />

      <View style={styles.toastWrapper}>
        <Toast />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  sheetContainer: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 40,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.9,
    alignSelf: "center",
    width: width * 0.95,
  },
  fullScreen: {
    maxHeight: "100%",
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    width: "100%",
    paddingBottom: 20,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  headerText: {
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 4,
  },
  locationText: {
    fontSize: 14,
    color: "#555",
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: "#444",
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#f9f9f9",
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#f9f9f9",
  },
  picker: {
    height: 55,
    width: "100%",
    color: "#000",
  },
  pickerIOS: {
    height: 160,
    width: "100%",
  },

  saveBtn: {
    backgroundColor: "#6366f1",
    paddingVertical: 14,
    borderRadius: 30,
    marginTop: 30,
  },
  saveText: {
    textAlign: "center",
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  cancelBtn: {
    marginTop: 14,
    padding: 10,
  },
  cancelText: {
    textAlign: "center",
    fontSize: 14,
    color: "#999",
  },
  toastWrapper: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
  },
});
