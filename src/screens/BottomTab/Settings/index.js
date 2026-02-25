import React, { useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  Animated,
  TouchableWithoutFeedback,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import ShippingAddressModal from "./ShippingAddress/ShippingAddressListScreen";
import { CommonActions, useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../../../constants/Context";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import GSTModal from "../../../Elements/Modal/GSTNumber";
import { t } from "../../../Language/translation/translatelang";
import LanguageModal from "../../../Elements/Modal/LanguageModal";
import { changeAppLanguage } from "../../../Language/translation/LanguageService";
import { useLanguageStore } from "../../../constants/Context/useLanguageStore";

const SettingsScreen = () => {
  const [showModal, setShowModal] = useState(false);
  const navigation = useNavigation();
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);
  const [userId, setUserId] = useState(null);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [gstModalVisible, setGstModalVisible] = useState(false);
  const { setLanguage } = useLanguageStore();

  const menu = [
    { title: "Update Profile", screen: "updateProfile" },
    { title: "Shipping Address", screen: "ShippingAddressModal" },
    { title: "Terms and Conditions", screen: "TermsAndConditions" },
    { title: "Feedback Community", screen: "FeedbackCommunity" },
    { title: "Ask Doubts", screen: "ChatBot" },
  ];

  const animation = useRef(new Animated.Value(darkMode ? 1 : 0)).current;

  useEffect(() => {
    const fetchUserId = async () => {
      try {
        const storedInfo = await AsyncStorage.getItem("userInfo");

        // console.log("Get Data form Local stoager for GST: ", storedInfo);

        if (!storedInfo) return;
        const parsed = JSON.parse(storedInfo);
        const id = parsed?._id || parsed?.user?._id;

        setUserId(id);
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };

    fetchUserId();
  }, []);

  useEffect(() => {
    Animated.timing(animation, {
      toValue: darkMode ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [darkMode]);

  const handleToggle = () => {
    Animated.timing(animation, {
      toValue: darkMode ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();

    toggleTheme();
  };

  const translateX = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 28],
  });

  const backgroundColor = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ["#f4f4f4", "#333"],
  });

  const handlePress = (screen) => {
    if (screen === "ShippingAddressModal") {
      setShowModal(true);
    } else {
      navigation.navigate(screen);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "login" }],
        })
      );
    } catch (error) {
      console.error("Error clearing AsyncStorage during logout:", error);
    }
  };

  const handleSelectLanguage = async (lang) => {
    await changeAppLanguage(lang.code);
    setLanguage(lang.code);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.topBar,
          { borderBottomColor: darkMode ? "#444" : "#ddd" },
        ]}
      >
        <Text style={[styles.topBarTitle, { color: colors.text }]}>
          {t("Settings")}
        </Text>
        <TouchableWithoutFeedback onPress={handleToggle}>
          <Animated.View style={[styles.toggleContainer, { backgroundColor }]}>
            <Feather
              name="sun"
              size={18}
              color={darkMode ? "#FFA500" : "#FFA500"}
              style={styles.iconLeft}
            />
            <Feather
              name="moon"
              size={18}
              color={darkMode ? "#fff" : "#aaa"}
              style={styles.iconRight}
            />
            <Animated.View
              style={[styles.knob, { transform: [{ translateX }] }]}
            />
          </Animated.View>
        </TouchableWithoutFeedback>
      </View>
      <View
        style={{
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <View>
          {/* Menu List */}
          {menu.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.item,
                { borderBottomColor: darkMode ? "#555" : "#eee" },
              ]}
              onPress={() => handlePress(item.screen)}
            >
              <Text style={[styles.itemText, { color: colors.text }]}>
                {t(item.title)}
              </Text>
              <Feather
                name="chevron-right"
                size={20}
                color={darkMode ? "#ccc" : "#000"}
              />
            </TouchableOpacity>
          ))}
          {/*  Language Option : Hide for this build */}
          <TouchableOpacity
            style={[
              styles.item,
              { borderBottomColor: darkMode ? "#555" : "#eee" },
            ]}
            onPress={() => setLanguageModalVisible(true)}
          >
            <Text style={[styles.itemText, { color: colors.text }]}>
              {t("Language")}
            </Text>
            <Feather
              name="chevron-right"
              size={20}
              color={darkMode ? "#ccc" : "#000"}
            />
          </TouchableOpacity>

          {/* GST Number Option */}
          <TouchableOpacity
            style={[
              styles.item,
              { borderBottomColor: darkMode ? "#555" : "#eee" },
            ]}
            onPress={() => setGstModalVisible(true)}
          >
            <Text style={[styles.itemText, { color: colors.text }]}>
              {t("GST Number")}
            </Text>
            <Feather
              name="chevron-right"
              size={20}
              color={darkMode ? "#ccc" : "#000"}
            />
          </TouchableOpacity>

          {/* Logout Button */}
          <TouchableOpacity
            style={[
              styles.item,
              { borderBottomColor: darkMode ? "#555" : "#eee" },
            ]}
            onPress={handleLogout}
          >
            <Text style={[styles.itemText, { color: colors.text }]}>
              {t("logout")}
            </Text>
            <Feather
              name="chevron-right"
              size={20}
              color={darkMode ? "#ccc" : "#000"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal */}
      {showModal && (
        <ShippingAddressModal onClose={() => setShowModal(false)} />
      )}

      {/* Show GST number modal */}
      <GSTModal
        visible={gstModalVisible}
        onClose={() => setGstModalVisible(false)}
        userId={userId}
        navigation={navigation}
        colors={colors}
      />
      <LanguageModal
        visible={languageModalVisible}
        onClose={() => setLanguageModalVisible(false)}
        onSelectLanguage={handleSelectLanguage}
      />
    </SafeAreaView>
  );
};

export default SettingsScreen;

const { width, height } = Dimensions.get("window");
const isTablet = Math.min(width, height) >= 600;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: width * 0.04,
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: isTablet ? 22 : 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  Deleteitem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: isTablet ? 20 : 14,
    paddingHorizontal: 10,
    borderWidth: 1.4,
    backgroundColor: "#e70b0b29",
    borderColor: "#ff0000b3",
    borderRadius: 12,
  },
  itemText: {
    fontSize: isTablet ? 20 : 18,
    color: "#000",
  },
  toggleContainer: {
    width: 70,
    height: 40,
    borderRadius: 30,
    padding: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },

  topBarTitle: {
    fontSize: isTablet ? 28 : 24,
    fontWeight: "600",
    color: "#000",
  },

  knob: {
    position: "absolute",
    width: 30,
    height: 30,
    borderRadius: 90,
    backgroundColor: "#fff",
    top: 5,
    left: 2,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  iconLeft: {
    marginLeft: 8,
  },
  iconRight: {
    marginRight: 8,
  },
});
