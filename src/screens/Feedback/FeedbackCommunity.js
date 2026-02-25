import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState, useContext, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import base_url from "../../base_url";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";
import { useLanguageStore } from "../../constants/Context/useLanguageStore";

const { width } = Dimensions.get("window");

const FeedbackCommunity = () => {
  const navigation = useNavigation();
  const { colors } = useContext(ThemeContext);
  const styles = getStyles(colors, width);

  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const { language } = useLanguageStore();

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchFeedbacks = async () => {
        try {
          setLoading(true);
          // ~Backup endpoint - api/feedback/getall/admin
          const res = await fetch(
            `https://threebapi-1067354145699.asia-south1.run.app/api/feedback/user?lang=${language}`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
              },
            }
          );
          const data = await res.json();

          console.log("data", data);

          if (data.success && data.feedbacks && isActive) {
            const publicFeedbacks = data.feedbacks.filter((f) => !f.isPrivate);
            setFeedbacks(publicFeedbacks);
          }
        } catch (error) {
          console.error("Error fetching feedbacks:", error);
        } finally {
          if (isActive) setLoading(false);
        }
      };

      fetchFeedbacks();

      return () => {
        isActive = false; // cleanup on unfocus
      };
    }, [])
  );

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <MaterialCommunityIcons
        key={i}
        name="star"
        size={16}
        color={i < rating ? "#f1c40f" : "#dcdcdc"}
      />
    ));
  };

  const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Feather
              name="chevron-left"
              size={width > 600 ? 28 : 26}
              color={colors.text}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t("Feedback Community")}</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={colors.buttonBackground} />
        ) : (
          feedbacks.map((item) => (
            <View style={styles.card} key={item._id}>
              <View style={styles.userRow}>
                <Image
                  source={{ uri: item.user?.profileImage || defaultAvatar }}
                  style={styles.avatar}
                />
                <View style={styles.userContent}>
                  <Text style={styles.name}>{item.user?.name || "User"}</Text>
                  <View style={styles.stars}>{renderStars(item.rating)}</View>
                  <Text style={styles.feedback}>{item.message}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("WriteFeedback")}
      >
        <Text style={styles.buttonText}>{t("Feedback Community")}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default FeedbackCommunity;

const getStyles = (colors, width) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scroll: {
      padding: 20,
      paddingBottom: 100,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingBottom: 20,
    },
    headerTitle: {
      fontSize: width > 600 ? 26 : 22,
      fontWeight: "bold",
      marginLeft: 10,
      color: colors.text,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 15,
      marginBottom: 15,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    userRow: {
      flexDirection: "row",
      marginBottom: 10,
    },
    avatar: {
      width: width > 600 ? 50 : 40,
      height: width > 600 ? 50 : 40,
      borderRadius: 50,
      marginRight: 10,
      elevation: 6,
    },
    name: {
      fontSize: width > 600 ? 18 : 15,
      fontWeight: "bold",
      color: colors.text,
    },
    stars: {
      flexDirection: "row",
      marginTop: 2,
    },
    feedback: {
      fontSize: width > 600 ? 16 : 13,
      color: colors.text,
      lineHeight: 20,
    },
    userContent: {
      flexShrink: 1,
    },
    button: {
      position: "absolute",
      bottom: "5%",
      backgroundColor: colors.buttonBackground,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: "center",
      marginBottom: 20,
      width: "80%",
      alignSelf: "center",
    },
    buttonText: {
      color: "#fff",
      fontWeight: "600",
      fontSize: width > 600 ? 18 : 15,
    },
  });
