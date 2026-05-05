import React, {
  useCallback,
  useEffect,
  useState,
  useContext,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LottieView from "lottie-react-native";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";
import { getReturnRequests } from "../../api/placeOrder/return";

const width = Dimensions.get("window").width;

const AllReturnProducts = () => {
  const navigation = useNavigation();
  const { colors } = useContext(ThemeContext);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async (isBackground = false) => {
    if (!isBackground) setLoading(true);

    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) {
        setLoading(false);
        return;
      }

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;

      const data = await getReturnRequests(id);

      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        const mappedOrders = data.data
          .filter((returnRequest) => returnRequest.products.length > 0)
          .map((returnRequest) => {
            let color = "#6C63FF";
            switch (returnRequest.status) {
              case "Pending": color = "#FFA500"; break;
              case "Approved": color = "#007BFF"; break;
              case "Processing": color = "#6C63FF"; break;
              case "Shipped": color = "#FF8C00"; break;
              case "Completed": color = "#1CD27F"; break;
              case "Rejected": color = "#FF3B30"; break;
              default: color = "#6C63FF";
            }

            return {
              id: returnRequest._id,
              orderId: returnRequest.orderId?.orderId || "N/A",
              status: returnRequest.status,
              items: returnRequest.products.length,
              imageUrl: returnRequest.boxImages?.[0]?.url || null,
              color,
              productId: returnRequest.products[0]?.productId || null,
              _id: returnRequest._id,
              productName: returnRequest.description || "Return Request",
              totalPrice: returnRequest.orderId?.totalPrice || 0,
              createdAt: returnRequest.createdAt,
            };
          });

        setOrders(mappedOrders);
        setError(null);
      } else {
        setOrders([]);
        setError("No return requests found");
      }
    } catch (err) {
      setOrders([]);
      const backendMsg = err?.response?.data?.message;
      
      if (
        err?.response?.status === 404 || 
        backendMsg === "No return requests found for this user." || 
        !data?.success
      ) {
        setError("No return requests found");
      } else {
        setError(t("An error occurred"));
      }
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
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.header, { color: colors.text }]}>{t("Return Orders")}</Text>
          <Text style={[styles.subHeader, { color: colors.text }]}>{t("View all orders")}</Text>
        </View>
      </View>

      {error === "No return requests found" || orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <LottieView
            source={{ uri: "https://assets9.lottiefiles.com/packages/lf20_0s6y82mf.json" }}
            autoPlay
            loop
            style={styles.lottie}
          />
          <Text style={[styles.emptyText, { color: colors.text }]}>
            {t("No return requests found")}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchOrders()}>
            <Text style={styles.retryBtnText}>{t("Refresh")}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {orders.map((order) => (
            <View key={order.id} style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.orderInfo}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.orderId, { color: colors.text }]}>#{order.orderId}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: order.color + "15" }]}>
                    <Text style={[styles.statusText, { color: order.color }]}>{t(order.status)}</Text>
                  </View>
                </View>
                <Text style={[styles.productName, { color: colors.text }]} numberOfLines={1}>
                  {order.productName}
                </Text>
                <View style={styles.rowBetween}>
                  <Text style={[styles.priceText, { color: colors.text }]}>₹{order.totalPrice}</Text>
                  {order.status === "Completed" && <Feather name="check-circle" size={16} color="#1CD27F" />}
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 15,
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
  },
  subHeader: {
    fontSize: 13,
    opacity: 0.5,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  orderCard: {
    borderWidth: 1,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: {
    fontSize: 15,
    fontWeight: "700",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontWeight: "700",
    fontSize: 12,
  },
  productName: {
    fontSize: 14,
    marginVertical: 8,
    opacity: 0.7,
  },
  priceText: {
    fontSize: 16,
    fontWeight: "800",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 80,
  },
  lottie: {
    width: width * 0.8,
    height: width * 0.8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: -20,
  },
  retryBtn: {
    marginTop: 25,
    backgroundColor: "#6C63FF",
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 30,
  },
  retryBtnText: {
    color: "#FFF",
    fontWeight: "700",
  },
});

export default AllReturnProducts;