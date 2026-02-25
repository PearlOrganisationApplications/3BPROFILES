import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LottieView from "lottie-react-native";
import {
  fetchUserProfile,
  updateUserProfile,
} from "../../../../api/userProfile";
import Toast from "react-native-toast-message";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { ThemeContext } from "../../../../constants/Context";
import { SafeAreaView } from "react-native-safe-area-context";
import { deleteAccount } from "../../../../api/deleteAccount/index";
import { t } from "../../../../Language/translation/translatelang";
import { useLanguageStore } from "../../../../constants/Context/useLanguageStore";

const UpdateProfileScreen = () => {
  const [image, setImage] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [userId, setUserId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigation = useNavigation();
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);
  const { language } = useLanguageStore();

  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const storedInfo = await AsyncStorage.getItem("userInfo");
        if (!storedInfo) return;

        const parsedInfo = JSON.parse(storedInfo);
        const id = parsedInfo?._id || parsedInfo?.user?._id;
        setUserId(id);

        if (id) {
          const profile = await fetchUserProfile(id, language);
          console.log("Profile:", profile);

          setName(profile.user?.name || "");
          setEmail(profile.user?.email || "");
          setPhone(profile.user?.number || "");
          setImage(profile.user?.profileImage || null);
        }
      } catch (error) {
        Alert.alert("Error", error?.message || t("Failed to load profile"));
      } finally {
        setIsLoading(false);
      }
    };

    loadUserInfo();
  }, []);

  const pickImage = async () => {
    if (!isEditing) return;

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleEditToggle = () => setIsEditing(true);

  const handleUpdateProfile = async () => {
    if (!userId) {
      Toast.show({
        type: "error",
        text1: t("User not found."),
      });
      return;
    }

    // 🌻 Empty Field Validation
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Toast.show({
        type: "error",
        text1: t("Validation Error"),
        text2: t("All fields are required."),
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;

    if (!emailRegex.test(email)) {
      Toast.show({
        type: "error",
        text1: t("Invalid Email"),
        text2: t("Please enter a valid email address"),
      });
      return;
    }

    if (!phoneRegex.test(phone)) {
      Toast.show({
        type: "error",
        text1: t("Invalid Phone Number"),
        text2: t("Please enter a valid phone number"),
      });
      return;
    }

    try {
      const payload = {
        name,
        email,
        number: phone,
        profileImage: image,
      };

      const updated = await updateUserProfile(userId, payload);
      console.log("Update successful:", updated);

      Toast.show({
        type: "success",
        text1: t("Success"),
        text2: t("Profile updated successfully"),
      });
      setIsEditing(false);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: t("Update Failed"),
        text2: t("Something went wrong."),
      });
      console.error("Update Error:", error);
    }
  };

  const handleAccountDelete = async () => {
    Alert.alert(
      t("Delete Account"),
      t(
        "Are you sure you want to delete your account? This action cannot be undone"
      ),
      [
        { text: t("Cancel"), style: "cancel" },
        {
          text: t("Delete"),
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              const res = await deleteAccount(userId);
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: "login" }],
                })
              );
            } catch (error) {
              console.error("Error during delete account :", error);
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View
        style={[styles.loaderContainer, { backgroundColor: colors.background }]}
      >
        <LottieView
          source={require("../../../../../assets/animation/Loading.json")}
          autoPlay
          loop
          style={{ width: 150, height: 150 }}
        />
        <Text style={styles.loadingText}>{t("Loading profile...")}</Text>
      </View>
    );
  }

  // const handleLogout = async () => {
  //   try {
  //     await AsyncStorage.clear();
  //     navigation.dispatch(
  //       CommonActions.reset({
  //         index: 0,
  //         routes: [{ name: "login" }],
  //       })
  //     );
  //   } catch (error) {
  //     console.error("Error clearing AsyncStorage during logout:", error);
  //   }
  // };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View>
          <Text style={[styles.heading, { color: colors.text }]}>
            {t("Profile")}
          </Text>
          <Text style={[styles.subHeading, { color: colors.text }]}>
            {t("Update Profile")}
          </Text>
        </View>
        {/* <TouchableOpacity onPress={handleLogout}>
          <Feather name="log-out" size={28} color="#6C63FF" />
        </TouchableOpacity> */}
      </View>

      <View style={styles.avatarContainer}>
        <TouchableOpacity onPress={pickImage}>
          <Image
            source={
              image
                ? { uri: image }
                : require("../../../../../assets/images/Common/default_profile.png")
            }
            style={styles.avatar}
          />
          {isEditing && (
            <View style={styles.editIconContainer}>
              <Feather name="edit-3" size={20} color={"#fff"} />
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={[styles.inputContainer, { backgroundColor: colors.input }]}>
        <TextInput
          style={[styles.input, { color: colors.text }]}
          value={name}
          onChangeText={setName}
          editable={isEditing}
          placeholder="Name"
          placeholderTextColor="#aaa"
        />
      </View>
      <View style={[styles.inputContainer, { backgroundColor: colors.input }]}>
        <TextInput
          style={[styles.input, { color: colors.text }]}
          value={email}
          onChangeText={setEmail}
          editable={isEditing}
          placeholder="Email"
          keyboardType="email-address"
          placeholderTextColor="#aaa"
        />
      </View>
      <View style={[styles.inputContainer, { backgroundColor: colors.input }]}>
        <TextInput
          style={[styles.input, { color: colors.text }]}
          value={phone}
          onChangeText={setPhone}
          editable={isEditing}
          placeholder="Phone"
          keyboardType="phone-pad"
          placeholderTextColor="#aaa"
        />
      </View>

      {isEditing ? (
        <TouchableOpacity style={styles.button} onPress={handleUpdateProfile}>
          <Text style={styles.buttonText}>{t("Update Profile")}</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleEditToggle}>
          <Text style={styles.buttonText}>{t("Edit Profile")}</Text>
        </TouchableOpacity>
      )}

      {/* Delete Account */}
      <TouchableOpacity
        style={[styles.Deleteitem]}
        onPress={handleAccountDelete}
      >
        <Feather name="trash-2" size={20} color="#ff0000b3" />
        <Text style={{ fontSize: 14, color: "red" }}>
          {t("Delete Account")}
        </Text>
      </TouchableOpacity>

      <Toast />
    </SafeAreaView>
  );
};

export default UpdateProfileScreen;

const { width, height } = Dimensions.get("window");
const isTablet = Math.min(width, height) >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: width * 0.05,
    backgroundColor: "#fff",
    paddingTop: isTablet ? 10 : 5,
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
  },
  subHeading: {
    fontSize: isTablet ? 16 : 14,
    color: "#555",
    marginBottom: 24,
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: 32,
    position: "relative",
  },
  avatar: {
    width: isTablet ? 140 : 100,
    height: isTablet ? 140 : 100,
    borderRadius: isTablet ? 70 : 50,
    resizeMode: "cover",
    backgroundColor: "#eee",
  },
  editIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#6C63FF",
    borderRadius: 12,
    padding: 6,
    borderWidth: 2,
    borderColor: "#fff",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F4FF",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: isTablet ? 14 : 12,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    fontSize: isTablet ? 16 : 14,
    color: "#000",
  },
  button: {
    marginTop: 30,
    backgroundColor: "#6C63FF",
    paddingVertical: isTablet ? 16 : 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: isTablet ? 17 : 15,
    fontWeight: "600",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },

  Deleteitem: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingVertical: isTablet ? 20 : 14,
    paddingHorizontal: 10,
    borderWidth: 1.4,
    backgroundColor: "#e70b0b29",
    borderColor: "#ff0000b3",
    borderRadius: 12,
    marginTop: 60,
  },
});
