import React, { useState, useCallback, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";

const base_url = "https://threebapi-1067354145699.asia-south1.run.app";
const { width } = Dimensions.get("window");

const TrackGraphScreen = () => {
  const navigation = useNavigation();
  const { colors } = useContext(ThemeContext);
  const [steps, setSteps] = useState([]);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [currentStatus, setCurrentStatus] = useState("");
  const [showReturnButton, setShowReturnButton] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState(null);
  const route = useRoute();
  const { orderId, returnDetails } = route.params;

  console.log("Return Details Data: ", returnDetails);

  // Clean up expired deliveries
  const cleanupExpiredDeliveries = async () => {
    try {
      const storedDeliveryTimes = await AsyncStorage.getItem("deliveryTimes");
      if (storedDeliveryTimes) {
        const deliveryTimes = JSON.parse(storedDeliveryTimes);
        const currentTime = new Date().getTime();
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;

        let hasChanges = false;
        Object.keys(deliveryTimes).forEach((orderId) => {
          const deliveryTime = new Date(deliveryTimes[orderId]).getTime();
          if (currentTime - deliveryTime > thirtyDays) {
            delete deliveryTimes[orderId];
            hasChanges = true;
          }
        });

        if (hasChanges) {
          await AsyncStorage.setItem(
            "deliveryTimes",
            JSON.stringify(deliveryTimes)
          );
        }
      }
    } catch (error) {
      console.error("Error cleaning up expired deliveries:", error);
    }
  };

  // Store delivery time when order is delivered
  const storeDeliveryTime = async (forceStore = false) => {
    try {
      const storedDeliveryTimes = await AsyncStorage.getItem("deliveryTimes");
      let deliveryTimes = {};

      if (storedDeliveryTimes) {
        deliveryTimes = JSON.parse(storedDeliveryTimes);
      }

      // Store delivery time if not already stored or if forced
      if (!deliveryTimes[orderId] || forceStore) {
        const deliveryDateTime = new Date().toISOString();
        deliveryTimes[orderId] = deliveryDateTime;
        await AsyncStorage.setItem(
          "deliveryTimes",
          JSON.stringify(deliveryTimes)
        );
        setDeliveryDate(deliveryDateTime);
        return deliveryDateTime;
      }

      setDeliveryDate(deliveryTimes[orderId]);
      return deliveryTimes[orderId];
    } catch (error) {
      console.error("Error storing delivery time:", error);
      return null;
    }
  };

  // Check if return button should be shown
  const checkReturnButtonVisibility = async (
    status,
    deliveryDateTime = null
  ) => {
    try {
      if (status !== "Delivered") {
        setShowReturnButton(false);
        return;
      }

      let deliveryTime = deliveryDateTime;

      if (!deliveryTime) {
        const storedDeliveryTimes = await AsyncStorage.getItem("deliveryTimes");
        if (storedDeliveryTimes) {
          const deliveryTimes = JSON.parse(storedDeliveryTimes);
          deliveryTime = deliveryTimes[orderId];
        }
      }

      if (deliveryTime) {
        const currentTime = new Date().getTime();
        const deliveryTimestamp = new Date(deliveryTime).getTime();
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;

        const isWithin30Days = currentTime - deliveryTimestamp < thirtyDays;
        setShowReturnButton(isWithin30Days);
        setDeliveryDate(deliveryTime);
      } else {
        setShowReturnButton(true);
      }
    } catch (error) {
      console.error("Error checking return button visibility:", error);
      if (status === "Delivered") {
        setShowReturnButton(true);
      }
    }
  };

  const buildStepsFromStatus = (status, statusTimes = {}) => {
    const allPossibleSteps = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    let relevantSteps = [];

    if (status === "Cancelled") {
      relevantSteps = allPossibleSteps.filter((label) => label !== "Delivered");
    } else {
      relevantSteps = allPossibleSteps.filter((label) => label !== "Cancelled");
    }

    return relevantSteps.map((label) => {
      let isCompleted = false;
      if (status === "Cancelled") {
        isCompleted = label === "Cancelled";
      } else {
        isCompleted =
          label === status ||
          allPossibleSteps.indexOf(label) < allPossibleSteps.indexOf(status);
      }

      return {
        label,
        isCompleted,
        time: statusTimes[label]
          ? new Date(statusTimes[label]).toLocaleString()
          : "",
      };
    });
  };

  // Handle return button press
  const handleReturnPress = () => {
    navigation.navigate("ReturnProduct", {
      orderId: orderId,
      returnDetails: returnDetails,
    });
  };

  // Calculate days remaining for return
  const getDaysRemaining = () => {
    if (!deliveryDate) return 30; // Default to 30 if just delivered

    const currentTime = new Date().getTime();
    const deliveryTime = new Date(deliveryDate).getTime();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const timeRemaining = thirtyDays - (currentTime - deliveryTime);
    const daysRemaining = Math.ceil(timeRemaining / (24 * 60 * 60 * 1000));

    return Math.max(0, daysRemaining);
  };

  useEffect(() => {
    cleanupExpiredDeliveries();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const fetchOrders = async () => {
        try {
          const storedInfo = await AsyncStorage.getItem("userInfo");
          if (!storedInfo) return;

          const parsedInfo = JSON.parse(storedInfo);
          const id = parsedInfo?._id || parsedInfo?.user?._id;

          const response = await fetch(
            `${base_url}/api/orders/get-orders/${id}`
          );
          const data = await response.json();

          console.log("Tracking Data: ", response);

          if (
            data.success &&
            Array.isArray(data.orders) &&
            data.orders.length > 0
          ) {
            const order = data.orders.find(
              (order) => order.orderId === orderId
            );

            if (!order) {
              setSteps([]);
              setTrackingNumber("");
              setCurrentStatus("");
              setShowReturnButton(false);
              return;
            }

            const product = order.products[0];
            const status = product.currentStatus;

            setTrackingNumber(order.orderId || "");
            setSteps(buildStepsFromStatus(status, order.updatedAt));
            setCurrentStatus(status);

            // Handle Delivered status
            if (
              status === "Delivered" &&
              returnDetails?.returnEligible === true
            ) {
              const deliveryDateTime = await storeDeliveryTime();
              await checkReturnButtonVisibility(status, deliveryDateTime);
            } else {
              setShowReturnButton(false);
            }
          }
        } catch (err) {
          console.error("Fetch orders error:", err);
        }
      };

      fetchOrders();
    }, [orderId])
  );

  return (
    <SafeAreaView
      style={[styles.mainContainer, { backgroundColor: colors.background }]}
    >
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Feather
              name="chevron-left"
              size={width > 600 ? 28 : 26}
              color={colors.text}
            />
          </TouchableOpacity>
          <Text style={[styles.header, { color: colors.text }]}>
            {t("Track Your Order")}
          </Text>
        </View>

        <ScrollView
          style={[styles.verticalStepsContainer, { borderColor: colors.dot }]}
        >
          {steps.map((step, index) => {
            const isCompleted = step.isCompleted;
            const isLast = index === steps.length - 1;
            const failedDelivery = step.label === "Cancelled" && isCompleted;

            return (
              <View key={index} style={styles.stepWrapper}>
                <View style={styles.stepRow}>
                  <View style={styles.iconColumn}>
                    <View
                      style={[
                        styles.stepCircle,
                        {
                          backgroundColor: failedDelivery
                            ? "#ff4d4f"
                            : isCompleted
                            ? "#4CAF50"
                            : colors.dot,
                        },
                      ]}
                    >
                      <Feather
                        name={
                          failedDelivery
                            ? "x-circle"
                            : isCompleted
                            ? "check"
                            : "circle"
                        }
                        size={12}
                        color="#fff"
                      />
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          styles.verticalLine,
                          { backgroundColor: colors.dot },
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.stepContent}>
                    <Text
                      style={[
                        styles.stepTitle,
                        {
                          color: failedDelivery
                            ? "#ff4d4f"
                            : isCompleted
                            ? "#4CAF50"
                            : colors.text,
                        },
                      ]}
                    >
                      {t(step.label)}
                    </Text>
                    <Text style={[styles.stepTime, { color: colors.text }]}>
                      {step.time}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>

        <View
          style={[styles.trackingContainer, { backgroundColor: colors.modal }]}
        >
          <View style={styles.trackingLeft}>
            <Text style={[styles.trackingLabel, { color: colors.text }]}>
              {t("Tracking Number")}
            </Text>
            <Text style={[styles.trackingCode, { color: colors.dot }]}>
              {trackingNumber}
            </Text>
          </View>
        </View>

        {currentStatus === "Delivered" && (
          <View style={[styles.successCard, { backgroundColor: "#e0f2f1" }]}>
            <View style={styles.successHeader}>
              <View style={styles.successLeft}>
                <Text style={styles.successTitle}>
                  {t("Successfully Delivered")}
                </Text>
                <Text style={styles.successText}>{t("success_delivery")}</Text>
                <Text style={styles.time}>
                  {steps.find((step) => step.label === "Delivered")?.time || ""}
                </Text>
              </View>
            </View>
            {showReturnButton && (
              <View style={styles.returnSection}>
                <TouchableOpacity
                  style={styles.returnButton}
                  onPress={handleReturnPress}
                  activeOpacity={0.8}
                >
                  <Feather name="corner-up-left" size={18} color="#fff" />
                  <Text style={styles.returnButtonText}>
                    {t("Return Orders")}
                  </Text>
                </TouchableOpacity>
                {/* {getDaysRemaining() > 0 && (
                  <Text style={styles.returnInfo}>
                    {getDaysRemaining()} {t("days left for return")}
                  </Text>
                )} */}
              </View>
            )}
          </View>
        )}

        {currentStatus === "Cancelled" && (
          <View style={[styles.successCard, { backgroundColor: "#ffe6e6" }]}>
            <Text style={[styles.successTitle, { color: "#ff4d4f" }]}>
              {t("Deliver Cancelled")}
            </Text>
            <Text style={[styles.successText, { color: colors.text }]}>
              {t("canclled_deliver")}
            </Text>
            <Text style={[styles.time, { color: colors.text }]}>
              {steps.find((step) => step.label === "Cancelled")?.time || ""}
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  container: {
    marginTop: 5,
    paddingHorizontal: 20,
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginBottom: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
  },
  trackingContainer: {
    marginTop: 20,
    padding: 12,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  trackingLeft: {
    flexDirection: "column",
  },
  trackingLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  trackingCode: {
    fontSize: 13,
  },
  successCard: {
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  successHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  successLeft: {
    flex: 1,
    paddingRight: 16,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2e7d32",
    marginBottom: 6,
  },
  successText: {
    fontSize: 14,
    color: "#2e7d32",
  },
  time: {
    fontSize: 12,
    color: "#1b5e20",
    marginTop: 10,
  },
  returnSection: {
    minWidth: "100%",
  },
  returnButton: {
    backgroundColor: "#ff6b35",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    elevation: 3,
    shadowColor: "#ff6b35",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    marginBottom: 4,
  },
  returnButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  returnInfo: {
    fontSize: 10,
    color: "#666",
    textAlign: "center",
    marginTop: 2,
  },
  verticalStepsContainer: {},
  stepWrapper: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    position: "relative",
  },
  iconColumn: {
    alignItems: "center",
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  verticalLine: {
    width: 2,
    position: "absolute",
    top: 24,
    bottom: -20,
    left: 11,
    zIndex: 0,
  },
  stepContent: {
    paddingLeft: 15,
    paddingTop: 2,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  stepTime: {
    fontSize: 12,
    marginTop: 2,
  },
});

export default TrackGraphScreen;
