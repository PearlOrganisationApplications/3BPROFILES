import React, { useCallback, useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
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
  const [error, setError] = useState(null);

  // Cleanup expired delivery times from AsyncStorage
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
      console.error("Error cleaning up expired deliveries:", error);
    }
  }, []);

  // Get user ID from AsyncStorage
  const getUserId = useCallback(async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) {
        throw new Error("User information not found");
      }

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;

      if (!id) {
        throw new Error("User ID not found in stored information");
      }

      return id;
    } catch (error) {
      console.error("Error getting user ID:", error);
      throw error;
    }
  }, []);

  // Map order data to display format
  const mapOrderData = useCallback((order, userId) => {
    const product = order?.products?.[0];
    if (!product) {
      console.warn(`Order ${order._id} has no product data`);
      return null;
    }

    // handle null productId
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
        "https://media.istockphoto.com/id/1147544807/vector/thumbnail-image-vector-graphic.jpg?s=612x612&w=0&k=20&c=rnCKVbdxqkjlcs3xH87-9gocETqpspHFXu5dIGB4wuM=",
      color,
      productId: productId ?? "N/A",
      _id: product._id,
      productName:
        product.productName || product?.productId?.title || "Unnamed Product",
      userId,
      returnEligible: order.returnEligible,
      deliveredAt: product.deliveredAt || order.deliveredAt || null,
    };
  }, []);

  // Fetch orders from API
  const fetchOrders = useCallback(
    async (isBackground = false) => {
      try {
        if (!isBackground) {
          setLoading(true);
          setError(null);
        }

        await cleanupExpiredDeliveries();

        // Get user ID
        let currentUserId = userId;

        if (!currentUserId) {
          currentUserId = await getUserId();
          setUserId(currentUserId);
        }

        // Fetch orders from API
        const response = await fetch(
          `${BASE_URL}/api/orders/get-orders/${currentUserId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        console.log("User all order data: ", data);

        // Validate response structure
        if (!data || typeof data !== "object") {
          throw new Error("Invalid response format");
        }

        if (!data.success) {
          throw new Error(data.message || "Failed to fetch orders");
        }

        if (!Array.isArray(data.orders)) {
          throw new Error("Orders data is not an array");
        }

        // Map and filter orders
        const mappedOrders = data.orders
          .map((order) => mapOrderData(order, currentUserId))
          .filter((order) => order !== null);

        setOrders(mappedOrders);

        if (mappedOrders.length === 0) {
          setError("no_orders");
        }
      } catch (err) {
        console.error("Error during get all orders:", err);

        if (!isBackground) {
          if (err.message.includes("User")) {
            setError("user_error");
          } else if (err.message.includes("HTTP error")) {
            setError("network_error");
          } else {
            setError("general_error");
          }
        }
      } finally {
        if (!isBackground) {
          setLoading(false);
        }
      }
    },
    [userId, cleanupExpiredDeliveries, getUserId, mapOrderData]
  );

  // Initial fetch on screen focus
  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [fetchOrders])
  );

  // Background polling
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders(true);
    }, POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, [fetchOrders]);

  // Loading state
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

  // Error state with beautiful fallback
  if (error) {
    const errorMessages = {
      no_orders: {
        icon: "📦",
        title: t("No Orders Yet"),
        message: t("You haven't placed any orders. Start shopping now!"),
        action: t("Start Shopping"),
      },
      user_error: {
        icon: "👤",
        title: t("Authentication Error"),
        message: t("Please log in again to view your orders"),
        action: t("Go to Login"),
      },
      network_error: {
        icon: "🌐",
        title: t("Connection Error"),
        message: t(
          "Unable to connect to the server. Please check your internet connection"
        ),
        action: t("Retry"),
      },
      general_error: {
        icon: "⚠️",
        title: t("Something Went Wrong"),
        message: t("We couldn't load your orders. Please try again"),
        action: t("Retry"),
      },
    };

    const errorConfig = errorMessages[error] || errorMessages.general_error;

    return (
      <SafeAreaView
        style={[styles.centerContainer, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>{errorConfig.icon}</Text>
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            {errorConfig.title}
          </Text>
          <Text style={[styles.errorMessage, { color: colors.text }]}>
            {errorConfig.message}
          </Text>
          <TouchableOpacity
            style={styles.errorButton}
            onPress={() => {
              if (error === "no_orders") {
                navigation.navigate("Home");
              } else if (error === "user_error") {
                navigation.navigate("Login");
              } else {
                fetchOrders();
              }
            }}
          >
            <Text style={styles.errorButtonText}>{errorConfig.action}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Main content
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={["top"]}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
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

        {/* Orders List */}
        {orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <Image
              source={{
                uri: order.imageUrl || "https://via.placeholder.com/60",
              }}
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
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
    opacity: 0.7,
  },
  errorButton: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 25,
    minWidth: 160,
  },
  errorButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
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
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  subHeader: {
    fontSize: 14,
    opacity: 0.6,
  },
  returnOrdersLink: {
    color: "#6C63FF",
    fontSize: 16,
    fontWeight: "600",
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
    borderRadius: 12,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 100,
    backgroundColor: "#F5F5F5",
    marginRight: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 6,
    opacity: 0.7,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusText: {
    fontWeight: "700",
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
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  trackText: {
    fontWeight: "600",
    fontSize: 12,
  },
});

export default AllOrders;
