import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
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
import Ionicons from "react-native-vector-icons/Ionicons";
import base_url from "../../base_url";

const { width } = Dimensions.get("window");

const PersonalFeedback = () => {
  const navigation = useNavigation();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${base_url}/api/feedback/get-feedbacks`);
        const data = await res.json();
        if (data.success && data.feedbacks) {
          const publicFeedbacks = data.feedbacks.filter((f) => !f.isPrivate);
          setFeedbacks(publicFeedbacks);
        }
      } catch (error) {
        console.error("Error fetching feedbacks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbacks();
  }, []);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Ionicons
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
            <Ionicons
              name="chevron-back"
              size={width > 600 ? 28 : 26}
              color="black"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Feedback</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#6C63FF" />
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
        <Text style={styles.buttonText}>Write Your Feedback</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default PersonalFeedback;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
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
  },
  card: {
    backgroundColor: "#fff",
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
    color: "#000",
  },
  stars: {
    flexDirection: "row",
    marginTop: 2,
  },
  feedback: {
    fontSize: width > 600 ? 16 : 13,
    color: "#333",
    lineHeight: 20,
  },
  userContent: {
    flexShrink: 1,
  },
  button: {
    position: "absolute",
    bottom: "5%",
    backgroundColor: "#6C63FF",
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
