import React, { useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Alert,
  Animated,
  Dimensions,
} from "react-native";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from "../../constants/Context";
import * as Notifications from "expo-notifications";
import { clearAllNotificaiton, getNotificaiton } from "../../api/Notification";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLanguageStore } from "../../constants/Context/useLanguageStore";
import { t } from "../../Language/translation/translatelang";

const { width } = Dimensions.get("window");

const NotificationScreen = () => {
  const navigation = useNavigation();
  const { colors } = useContext(ThemeContext);
  const { language } = useLanguageStore();

  const [notifications, setNotifications] = useState([]);
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) return;

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;
      setUserId(id);

      const res = await getNotificaiton(id, language);
      console.log("Rest Data fro Notification: ", res);

      if (res?.notifications) {
        const formattedNotifications = res.notifications.map((n) => ({
          title: n.title,
          details: n.body,
          createdAt: n.createdAt,
        }));
        setNotifications(formattedNotifications);

        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    } catch (error) {
      console.error("❌ Error fetching notifications:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const clearAllNotifications = async () => {
    Alert.alert(
      t("Clear") + " " + t("Notification") || "Clear All Notifications",
      t("Are you sure you want to clear all notifications") ||
        "Are you sure you want to clear all notifications",
      [
        {
          text: t("Cancel") || "Cancel",
          style: "cancel",
        },
        {
          text: t("Clear") || "Clear All",
          style: "destructive",
          onPress: () => {
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }).start(async () => {
              try {
                await clearAllNotificaiton(userId);
                setNotifications([]);
              } catch (error) {
                console.error(
                  "❌ Error clearing notifications:",
                  error.message
                );
              }
            });
          },
        },
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffTime / (1000 * 60));

    if (diffDays > 0) {
      return `${diffDays}d ago`;
    } else if (diffHours > 0) {
      return `${diffHours}h ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes}m ago`;
    } else {
      return "Just now";
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchNotifications();
    }
  }, [isFocused]);

  useEffect(() => {
    if (isFocused) {
      fetchNotifications();
    }
  }, [isFocused]);

  useEffect(() => {
    const sub = Notifications.addNotificationReceivedListener(
      (notification) => {
        const { title, body } = notification.request.content;
        setNotifications((prev) => [
          {
            title: title || "New Notification",
            details: body || "",
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    );

    return () => {
      Notifications.removeNotificationSubscription(sub);
    };
  }, []);

  const renderNotificationItem = ({ item, index }) => (
    <Animated.View
      style={[
        styles.notificationCard,
        {
          backgroundColor: colors.card,
          shadowColor: colors.text,
          opacity: fadeAnim,
        },
      ]}
    >
      <TouchableOpacity style={styles.notificationContent} activeOpacity={0.7}>
        <View style={styles.notificationHeader}>
          <View
            style={[styles.notificationIcon, { backgroundColor: "#6C63FF" }]}
          >
            <Feather name="bell" size={16} color="#ffffff" />
          </View>
          <View style={styles.notificationMeta}>
            <Text
              style={[styles.notificationTitle, { color: colors.text }]}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            {item.createdAt && (
              <Text style={[styles.timeStamp, { color: "#a0a0a0" }]}>
                {formatDate(item.createdAt)}
              </Text>
            )}
          </View>
        </View>
        <Text
          style={[styles.notificationDetails, { color: "#afafaf" }]}
          numberOfLines={3}
        >
          {item.details}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View
        style={[
          styles.emptyIconContainer,
          { backgroundColor: colors.dot + "20" || "#f0f0f0" },
        ]}
      >
        <Feather name="bell-off" size={64} color={"#a0a0a0"} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        {t("No Notifications") || "No Notifications"}
      </Text>
      <Text style={[styles.emptySubtitle, { color: "#a0a0a0" }]}>
        {t("You're all caught up! New notifications will appear here.") ||
          "You're all caught up! New notifications will appear here."}
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Enhanced Header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.dot + "20" || "#f0f0f0" },
        ]}
      >
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backButton,
              { backgroundColor: colors.dot + "10" || "#f5f5f5" },
            ]}
            activeOpacity={0.7}
          >
            <Feather name="chevron-left" size={24} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              {t("Notification")}
            </Text>
            <Text
              style={[styles.headerSubtitle, { color: colors.dot || "#888" }]}
            >
              {notifications.length} {t("Notification")}
              {/* {notifications.length === 1 ? "Notification" : "Notification"} */}
            </Text>
          </View>
        </View>

        {notifications.length > 0 && (
          <TouchableOpacity
            onPress={clearAllNotifications}
            style={[styles.clearButton, { backgroundColor: "#FF6B6B" }]}
            activeOpacity={0.8}
          >
            <Feather name="x-octagon" size={16} color="#ffffff" />
            <Text style={styles.clearButtonText}>{t("Clear")}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Notifications List */}
      {notifications.length > 0 ? (
        <Animated.View style={[styles.listContainer, { opacity: fadeAnim }]}>
          <FlatList
            data={notifications}
            keyExtractor={(item, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            renderItem={renderNotificationItem}
            contentContainerStyle={styles.notificationList}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            onRefresh={fetchNotifications}
            refreshing={loading}
          />
        </Animated.View>
      ) : (
        renderEmptyState()
      )}
    </SafeAreaView>
  );
};

export default NotificationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  clearButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  listContainer: {
    flex: 1,
  },
  notificationList: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
  },
  notificationCard: {
    borderRadius: 8,
    marginVertical: 4,
    elevation: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    overflow: "hidden",
  },
  notificationContent: {
    padding: 16,
  },
  notificationHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  notificationIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  notificationMeta: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
    marginBottom: 4,
  },
  timeStamp: {
    fontSize: 12,
    fontWeight: "500",
  },
  notificationDetails: {
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 44,
  },
  separator: {
    height: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});
