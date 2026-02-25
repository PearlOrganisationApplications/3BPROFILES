import React, {
  useCallback,
  useEffect,
  useState,
  useContext,
  useActionState,
} from "react";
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
import { Ionicons, Feather } from "@expo/vector-icons";
import { Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";
import { getReturnRequests } from "../../api/placeOrder/return";

const width = Dimensions.get("window").width;

const AllReturnProducts = () => {
  const navigation = useNavigation();

  const { colors } = useContext(ThemeContext);

  const [orders, setOrders] = useState([]);
  const [userId, setUserId] = useState();
  const [returnDetails, setReturnDetails] = useState({
    productId: "",
    orderId: "",
    userId: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async (isBackground = false) => {
    if (!isBackground) setLoading(true);

    const storedInfo = await AsyncStorage.getItem("userInfo");
    if (!storedInfo) return;

    const parsedInfo = JSON.parse(storedInfo);
    const id = parsedInfo?._id || parsedInfo?.user?._id;
    setUserId(id);

    try {
      const data = await getReturnRequests(id);

      if (data.success && Array.isArray(data.data)) {
        const mappedOrders = data.data
          .filter((returnRequest) => returnRequest.products.length > 0)
          .map((returnRequest) => {
            let color = "#6C63FF";

            switch (returnRequest.status) {
              case "Pending":
                color = "#FFA500";
                break;
              case "Approved":
                color = "#007BFF";
                break;
              case "Processing":
                color = "#6C63FF";
                break;
              case "Shipped":
                color = "#FF8C00";
                break;
              case "Completed":
                color = "#1CD27F";
                break;
              case "Rejected":
                color = "#FF3B30";
                break;
              default:
                color = "#6C63FF";
            }

            return {
              id: returnRequest._id,
              orderId: returnRequest.orderId?.orderId || "N/A",
              status: returnRequest.status,
              items: returnRequest.products.length,
              // Using box image if available, otherwise no image
              imageUrl: returnRequest.boxImages?.[0]?.url || null,
              color,
              productId: returnRequest.products[0]?.productId || null,
              _id: returnRequest._id,
              productName: returnRequest.description || "Return Request",
              userId: id,
              totalPrice: returnRequest.orderId?.totalPrice || 0,
              createdAt: returnRequest.createdAt,
              boxSerialNumbers: returnRequest.boxSerialNumbers || [],
            };
          });

        setOrders(mappedOrders);
        setError(null);
      } else {
        setError(t("Nothing to show!!"));
      }
    } catch (err) {
      setError("An error occurred");
      console.error(err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [])
  );

  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          {
            justifyContent: "center",
            flex: 1,
            backgroundColor: colors.background,
          },
        ]}
      >
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { justifyContent: "center", flex: 1 }]}>
        <Text style={{ color: "red", textAlign: "center" }}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Feather
                name="chevron-left"
                size={width > 600 ? 28 : 26}
                color={colors.text}
              />
            </TouchableOpacity>
            <View>
              <Text style={[styles.header, { color: colors.text }]}>
                {t("Return Orders")}
              </Text>
              <Text style={[styles.subHeader, { color: colors.text }]}>
                {t("View all orders")}
              </Text>
            </View>
          </View>
        </View>

        {orders.map((order, index) => {
          return (
            <View key={order.id} style={styles.orderCard}>
              <View
                style={[styles.orderInfo, !order.imageUrl && { marginLeft: 0 }]}
              >
                <Text style={[styles.orderId, { color: colors.text }]}>
                  {t("Order")} {order.orderId}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text style={[styles.statusText, { color: order.color }]}>
                    {t(order.status)}
                  </Text>
                  {order.status === "Completed" && (
                    <Feather
                      name="check-circle"
                      size={16}
                      color="#1CD27F"
                      style={{ marginLeft: 6 }}
                    />
                  )}
                </View>
                {order.productName && (
                  <Text style={[styles.productName, { color: colors.text }]}>
                    {order.productName}
                  </Text>
                )}
                {order.totalPrice > 0 && (
                  <Text style={[styles.priceText, { color: colors.text }]}>
                    ₹{order.totalPrice}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 10,
    height: "100%",
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 24,
  },
  profileIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
  },
  subHeader: {
    fontSize: 14,
    color: "#888",
  },
  orderCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 0.3,
    borderColor: "#9999",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 8,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 80,
    backgroundColor: "#EEE",
    marginRight: 10,
  },
  orderInfo: {
    flex: 1,
    marginLeft: 10,
  },
  orderId: {
    color: "#888",
    fontWeight: "500",
    marginBottom: 6,
  },
  statusText: {
    fontWeight: "700",
    fontSize: 14,
  },
  productName: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  priceText: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  actionBlock: {
    alignItems: "flex-end",
  },
  itemsText: {
    fontSize: 12,
    color: "#444",
    marginBottom: 6,
  },
  trackButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 0.8,
    borderColor: "#8888",
  },
  trackText: {
    color: "#888",
    fontWeight: "600",
    fontSize: 12,
  },
});

export default AllReturnProducts;
