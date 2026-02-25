import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Switch,
  Platform,
} from "react-native";
import {
  Ionicons,
  Feather,
  FontAwesome5,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { ThemeContext } from "../../constants/Context"; // Import ThemeContext
import base_url from "../../base_url";
import { t } from "../../Language/translation/translatelang";
import ShowNormalAlert from "../../Elements/Modal/ShowNormalAlert";

const WriteFeedback = () => {
  const [feedbackType, setFeedbackType] = useState("Public");
  const [feedbackText, setFeedbackText] = useState("");
  const [rating, setRating] = useState(0);
  const isPrivate = feedbackType === "Private";
  const navigation = useNavigation();
  const { colors } = useContext(ThemeContext);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const toggleSwitch = () => {
    setFeedbackType((prev) => (prev === "Private" ? "Public" : "Private"));
  };

  const renderStars = () => {
    return [...Array(5)].map((_, index) => {
      const starNumber = index + 1;
      return (
        <TouchableOpacity key={index} onPress={() => setRating(starNumber)}>
          <MaterialCommunityIcons
            name={starNumber <= rating ? "star" : "star-four-points-outline"}
            size={28}
            color="#ECA61B"
            style={{ marginHorizontal: 3 }}
          />
        </TouchableOpacity>
      );
    });
  };

  const submitFeedback = async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) return;

      const parsedInfo = JSON.parse(storedInfo);
      const userId = parsedInfo?._id || parsedInfo?.user?._id;

      const payload = {
        userId,
        message: feedbackText,
        rating,
        isPrivate,
      };

      const response = await fetch(`${base_url}/api/feedback/add-feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setShowSuccessModal(true);
        setFeedbackText("");
        setRating(0);
        setFeedbackType("Public");
        setTimeout(() => {
          navigation.goBack();
        }, 4000);
      } else {
        console.error("Error submitting feedback:", data);
        alert("Please add your feedback.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong. Please check your connection.");
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={{ padding: Platform.OS === "ios" ? 16 : 20 }}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Feather name="chevron-left" size={25} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.text }]}>
          {t("feedback_heading")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          {t("feedback__subheading")}
        </Text>

        <View style={styles.starContainer}>{renderStars()}</View>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.input, color: colors.text },
          ]}
          placeholder={t("write a feedback for us in public or private")}
          placeholderTextColor={colors.text}
          multiline
          value={feedbackText}
          onChangeText={setFeedbackText}
        />

        <View style={styles.toggleContainer}>
          <Text style={[styles.toggleLabel, { color: colors.text }]}>
            {t(feedbackType)}
          </Text>
          <Switch
            value={feedbackType === "Public"}
            onValueChange={(value) =>
              setFeedbackType(value ? "Public" : "Private")
            }
            thumbColor="#fff"
            trackColor={{ false: "#ccc", true: "#673DE6" }}
          />
        </View>

        <Text style={[styles.toggleDescription, { color: colors.dot }]}>
          {isPrivate ? t("public__feedback") : t("private__feedback")}
        </Text>

        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: colors.buttonBackground },
          ]}
          onPress={submitFeedback}
        >
          <Text style={[styles.submitText, { color: "#fff" }]}>
            {feedbackType === "Private"
              ? t("Save_Public_Feedback")
              : t("Save_Private_Feedback")}
          </Text>
        </TouchableOpacity>
      </View>

      <ShowNormalAlert
        visible={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          navigation.goBack();
        }}
        heading={t("Thank_you")}
        subheading={t("feedback__submitted")}
      />
    </SafeAreaView>
  );
};

export default WriteFeedback;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    marginBlock: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 20,
  },
  starContainer: {
    flexDirection: "row",
    marginBottom: 20,
    alignItems: "center",
  },
  input: {
    height: 120,
    borderWidth: 1.5,
    borderColor: "#673DE6",
    borderRadius: 12,
    padding: 12,
    textAlignVertical: "top",
    fontSize: 15,
    marginBottom: 20,
  },
  toggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 5,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: "500",
  },
  toggleDescription: {
    fontSize: 12,
    marginBottom: 40,
  },
  submitButton: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  submitText: {
    fontWeight: "600",
    fontSize: 15,
  },
});
