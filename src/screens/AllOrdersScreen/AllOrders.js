import React, { useCallback, useEffect, useState, useContext, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Animated,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";

const BASE_URL = "https://threebapi-1067354145699.asia-south1.run.app";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const POLLING_INTERVAL = 8000;

const { width } = Dimensions.get("window");

const STATUS_COLORS = {
  Pending: "#FFA500",
  Confirmed: "#007BFF",
  Shipped: "#6C63FF",
  "Out for Delivery": "#FF8C00",
  Delivered: "#1CD27F",
  Cancelled: "#FF3B30",
  default: "#6C63FF",
};

const AllOrders = () => {
  const navigation = useNavigation();
  const { colors } = useContext(ThemeContext);

  const [orders, setOrders] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const[error, setError] = useState(null);

  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (error === "no_orders") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: -20,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [error, floatAnim]);

  const cleanupExpiredDeliveries = useCallback(async () => {
    try {
      const storedDeliveryTimes = await AsyncStorage.getItem("deliveryTimes");
      if (!storedDeliveryTimes) return;

      const deliveryTimes = JSON.parse(storedDeliveryTimes);
      const currentTime = Date.now();
      const updatedDeliveryTimes = {};

      Object.entries(deliveryTimes).forEach(([orderId, deliveryTime]) => {
        const timeDiff = currentTime - new Date(deliveryTime).getTime();
        if (timeDiff <= THIRTY_DAYS_MS) {
          updatedDeliveryTimes[orderId] = deliveryTime;
        }
      });

      await AsyncStorage.setItem(
        "deliveryTimes",
        JSON.stringify(updatedDeliveryTimes)
      );
    } catch (error) {
      console.error(error);
    }
  },[]);

  const getUserId = useCallback(async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) throw new Error("User information not found");

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;

      if (!id) throw new Error("User ID not found in stored information");

      return id;
    } catch (error) {
      throw error;
    }
  },[]);

  const mapOrderData = useCallback((order, currentUserId) => {
    const product = order?.products?.[0];
    if (!product) return null;

    let productId = null;
    if (product.productId) {
      productId =
        typeof product.productId === "object"
          ? product.productId._id || product.productId.id
          : product.productId;
    }

    const status = product.currentStatus || order.currentStatus || "Pending";
    const color = STATUS_COLORS[status] || STATUS_COLORS.default;

    return {
      id: order._id,
      orderId: order.orderId,
      status,
      items: product.quantity || 1,
      imageUrl:
        product?.image?.url ||
        product?.productId?.image?.url ||
        "https://via.placeholder.com/150",
      color,
      productId: productId ?? "N/A",
      _id: product._id,
      productName:
        product.productName || product?.productId?.title || "Unnamed Product",
      userId: currentUserId,
      returnEligible: order.returnEligible,
      deliveredAt: product.deliveredAt || order.deliveredAt || null,
    };
  },[]);

  const fetchOrders = useCallback(
    async (isBackground = false) => {
      try {
        if (!isBackground) {
          setLoading(true);
          setError(null);
        }

        await cleanupExpiredDeliveries();
        let currentUserId = userId;

        if (!currentUserId) {
          currentUserId = await getUserId();
          setUserId(currentUserId);
        }

        const response = await fetch(
          `${BASE_URL}/api/orders/get-orders/${currentUserId}`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }
        );

        const data = await response.json();

        if (response.status === 404 || (data.success && data.orders?.length === 0)) {
          setOrders([]);
          setError("no_orders");
          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch orders");
        }

        const mappedOrders = data.orders
          .map((order) => mapOrderData(order, currentUserId))
          .filter((order) => order !== null);

        setOrders(mappedOrders);

        if (mappedOrders.length === 0) {
          setError("no_orders");
        }
      } catch (err) {
        if (!isBackground) {
          if (err.message.includes("User")) {
            setError("user_error");
          } else {
            setError("network_error");
          }
        }
      } finally {
        if (!isBackground) {
          setLoading(false);
        }
      }
    },[userId, cleanupExpiredDeliveries, getUserId, mapOrderData]
  );

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [fetchOrders])
  );

  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders(true);
    }, POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, [fetchOrders]);

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.centerContainer, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          {t("Loading your orders...")}
        </Text>
      </SafeAreaView>
    );
  }

  if (error === "no_orders") {
    return (
      <SafeAreaView
        style={[styles.centerContainer, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <Animated.View style={[styles.emptyContent, { transform: [{ translateY: floatAnim }] }]}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="shopping-search" size={80} color="#6C63FF" />
            <Text style={styles.floatingEmojiLeft}>✨</Text>
            <Text style={styles.floatingEmojiRight}>🛒</Text>
          </View>
        </Animated.View>
        <Text style={[styles.errorTitle, { color: colors.text }]}>
          {t("No Orders Found")}
        </Text>
        <Text style={[styles.errorMessage, { color: colors.text }]}>
          {t("Your shopping bag is empty. Let's fill it with something amazing!")}
        </Text>
        <TouchableOpacity
          style={styles.errorButton}
          onPress={() => navigation.navigate("Home")}
        >
          <Text style={styles.errorButtonText}>{t("Start Order 🚀")}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (error && error !== "no_orders") {
    const errorConfig = {
      user_error: {
        icon: "👤",
        title: t("Authentication Error"),
        message: t("Please log in again to view your orders"),
        action: t("Go to Login"),
        route: "Login"
      },
      network_error: {
        icon: "🌐",
        title: t("Connection Error"),
        message: t("Unable to connect to the server. Please check your internet connection"),
        action: t("Retry"),
        route: null
      }
    }[error] || {
      icon: "⚠️",
      title: t("Something Went Wrong"),
      message: t("We couldn't load your orders. Please try again"),
      action: t("Retry"),
      route: null
    };

    return (
      <SafeAreaView
        style={[styles.centerContainer, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>{errorConfig.icon}</Text>
          <Text style={[styles.errorTitle, { color: colors.text }]}>{errorConfig.title}</Text>
          <Text style={[styles.errorMessage, { color: colors.text }]}>{errorConfig.message}</Text>
          <TouchableOpacity
            style={styles.errorButton}
            onPress={() => errorConfig.route ? navigation.navigate(errorConfig.route) : fetchOrders()}
          >
            <Text style={styles.errorButtonText}>{errorConfig.action}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={["top"]}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View>
              <Text style={[styles.header, { color: colors.text }]}>
                {t("All Orders")}
              </Text>
              <Text style={[styles.subHeader, { color: colors.text }]}>
                {t("View all orders")}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate("AllReturnProducts")}
          >
            <Text style={styles.returnOrdersLink}>{t("Return Orders")}</Text>
          </TouchableOpacity>
        </View>

        {orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <Image
              source={{ uri: order.imageUrl }}
              style={styles.productImage}
              resizeMode="cover"
            />
            <View style={styles.orderInfo}>
              <Text style={[styles.orderId, { color: colors.text }]}>
                {t("Order")} {order.orderId}
              </Text>
              <View style={styles.statusContainer}>
                <Text style={[styles.statusText, { color: order.color }]}>
                  {t(order.status)}
                </Text>
                {order.status === "Delivered" && (
                  <Feather
                    name="check-circle"
                    size={16}
                    color="#1CD27F"
                    style={styles.checkIcon}
                  />
                )}
              </View>
            </View>

            <View style={styles.actionBlock}>
              <Text style={[styles.itemsText, { color: colors.text }]}>
                {order.items} {t("items")}
              </Text>
              <TouchableOpacity
                style={styles.trackButton}
                onPress={() => {
                  const details = {
                    productId: order.productId,
                    orderId: order.id,
                    userId: order.userId,
                    productName: order.productName,
                    returnEligible: order.returnEligible,
                    _id: order._id,
                  };
                  navigation.navigate("ProductTrackerScreen", {
                    orderId: order.orderId,
                    returnDetails: details,
                  });
                }}
              >
                <Text style={[styles.trackText, { color: colors.text }]}>
                  {t("Track")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: "500",
  },
  emptyContent: {
    alignItems: "center",
    marginBottom: 40,
  },
  iconCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(108, 99, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  floatingEmojiLeft: {
    position: "absolute",
    top: 15,
    left: 15,
    fontSize: 32,
  },
  floatingEmojiRight: {
    position: "absolute",
    bottom: 25,
    right: 5,
    fontSize: 40,
  },
  errorContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    maxWidth: 400,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 12,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 24,
    opacity: 0.7,
  },
  errorButton: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: 35,
    paddingVertical: 16,
    borderRadius: 30,
    minWidth: 180,
    elevation: 6,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  errorButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  headerLeft: {
    flex: 1,
  },
  header: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 4,
  },
  subHeader: {
    fontSize: 14,
    opacity: 0.6,
  },
  returnOrdersLink: {
    color: "#6C63FF",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 4,
  },
  orderCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 16,
  },
  productImage: {
    width: 65,
    height: 65,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    marginRight: 15,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    opacity: 0.6,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusText: {
    fontWeight: "800",
    fontSize: 14,
  },
  checkIcon: {
    marginLeft: 6,
  },
  actionBlock: {
    alignItems: "flex-end",
  },
  itemsText: {
    fontSize: 12,
    marginBottom: 8,
    opacity: 0.6,
  },
  trackButton: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  trackText: {
    fontWeight: "700",
    fontSize: 13,
  },
});

export default AllOrders;