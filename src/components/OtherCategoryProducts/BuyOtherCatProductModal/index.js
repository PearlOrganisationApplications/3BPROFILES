import React, { useState, useEffect, useContext } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions,
  BackHandler,
  ActivityIndicator,
} from "react-native";
import LottieView from "lottie-react-native";
import { ThemeContext } from "../../../constants/Context";
import { placeOrder } from "../../../api/placeOrder";
import { t } from "../../../Language/translation/translatelang";
import { useNavigation } from "@react-navigation/native";

const { height } = Dimensions.get("window");

const BuyOtherCatProductModal = ({ visible, onClose, data }) => {
  const [showAnimation, setShowAnimation] = useState(false);
  const [isSuccess, setIsSuccess] = useState(true);
  const { colors } = useContext(ThemeContext);
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const backAction = () => {
      if (visible) {
        onClose();
        return true;
      }
      return false;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [visible]);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const orderPayload = {
        userId: data?.userId,
        shippingAddressId: data?.shippingAddressId,
        gstnumber: data?.gstnumber,
        items: [
          {
            productId: data?.productId,
            // materialId: data?.materialId,
            productName: data?.productName,
            modelNo: data?.modelNo,
            company: data?.company,
            materialName: data?.materialName,
            selectedSize: data?.selectedSize,
            quantity: data?.quantity,
            discount: data?.discount || 0,
            price: data?.price,
            totalPrice: totalPrice,
          },
        ],
      };

      console.log("Order Payload:", orderPayload);

      const result = await placeOrder(orderPayload);
      console.log("Order placed successfully ----->", result);

      setIsSuccess(true);
      setShowAnimation(true);
      setTimeout(() => {
        setShowAnimation(false);
        onClose();
      }, 4000);
    } catch (error) {
      console.error("Order placement failed:", error?.message || error);
      setError(error?.message || "An error occurred while placing the order.");
      setIsSuccess(false);
      setShowAnimation(true);
      setTimeout(() => {
        setShowAnimation(false);
      }, 4000);
    } finally {
      setLoading(false);
    }
  };
  const price = data?.price || 0;
  const quantity = data?.quantity || 1;
  const discount = data?.discount || 0;

  const totalWithoutDiscount = price * quantity;
  const discountAmount = totalWithoutDiscount * (discount / 100);
  const totalPrice = totalWithoutDiscount - discountAmount;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.card }]}>
          {showAnimation ? (
            <View style={styles.animationWrapper}>
              <LottieView
                source={
                  isSuccess
                    ? require("../../../../assets/animation/successful.json")
                    : require("../../../../assets/animation/cancekproduct.json")
                }
                autoPlay
                loop
                style={styles.lottie}
              />
              <Text style={[styles.successText, { color: colors.text }]}>
                {isSuccess
                  ? t("Purchase Successful!")
                  : error || t("Something went wrong!")}
              </Text>
            </View>
          ) : (
            <ScrollView
              contentContainerStyle={{ paddingBottom: 30 }}
              showsVerticalScrollIndicator={false}
            >
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View>
                  <View style={styles.dragIndicator} />
                  <Text style={[styles.title, { color: colors.text }]}>
                    {t("Confirm Purchase")}
                  </Text>
                  <Image
                    source={{ uri: data?.prductImage }}
                    style={{
                      width: "100%",
                      height: 100,
                      resizeMode: "contain",
                      alignSelf: "center",
                    }}
                  />
                  <Text style={[styles.name, { color: colors.text }]}>
                    {data?.productName}
                  </Text>

                  {data?.pieces && (
                    <View style={styles.detailRow}>
                      <Text style={styles.label}>Pieces</Text>
                      <Text style={styles.value}>{data?.pieces}/package</Text>
                    </View>
                  )}
                  <View style={styles.detailRow}>
                    <Text style={styles.label}>{t("Material")}:</Text>
                    <Text style={styles.value}>{data?.materialName}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.label}>{t("Company")}:</Text>
                    <Text style={styles.value}>{data?.company}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.label}>{t("Size")}:</Text>
                    <Text style={styles.value}>{data?.selectedSize}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.label}>{t("Quantity")}:</Text>
                    <Text style={styles.value}>{data?.quantity}</Text>
                  </View>
                  {/* <View style={styles.detailRow}>
                    <Text style={styles.label}>Price x Quantity:</Text>
                    <Text style={styles.value}>
                      ₹{totalWithoutDiscount.toFixed(2)}
                    </Text>
                  </View> */}
                  {discount > 0 && (
                    <>
                      <View style={styles.detailRow}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          {t("Discount")} :
                        </Text>
                        <Text style={[styles.discountText]}>{discount}%</Text>
                      </View>

                      <View style={styles.detailRow}>
                        <Text style={[styles.label, { color: colors.text }]}>
                          You Save:
                        </Text>
                        <Text style={styles.discountAmountText}>
                          - ₹{discountAmount.toFixed(2)}
                        </Text>
                      </View>
                    </>
                  )}

                  {/* <View
                    style={[
                      styles.detailRow,
                      {
                        justifyContent: "space-between",
                        alignItems: "center",
                        backgroundColor: colors.modal,
                        padding: 12,
                        borderRadius: 10,
                        marginBottom: 10,
                      },
                    ]}
                  >
                    <Text style={[styles.label, { color: colors.text }]}>
                      {t("GST Number")}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        if (!data?.gstnumber) {
                          navigation.navigate("SettingsScreen");
                        }
                      }}
                      activeOpacity={data?.gstnumber ? 1 : 0.7}
                    >
                      <Text
                        style={{
                          color: "#6C63FF",
                          fontWeight: "700",
                        }}
                      >
                        {data?.gstnumber || t("Add GST Number")}
                      </Text>
                    </TouchableOpacity>
                  </View> */}

                  <View style={[styles.detailRow, styles.totalRow]}>
                    <Text style={styles.labelFinal}>{t("Total Price")}:</Text>
                    <Text style={styles.totalPriceText}>
                      ₹{totalPrice.toFixed(2)}
                    </Text>
                  </View>

                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={onClose}
                    >
                      <Text style={styles.cancelButtonText}>
                        {t("Cancel")}{" "}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.confirmButton}
                      onPress={handleConfirm}
                    >
                      {loading ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text style={styles.confirmButtonText}>
                          {t("Confirm Purchase")}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default BuyOtherCatProductModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    borderRadius: 20,
    padding: 20,
    width: "92%",
    maxHeight: height * 0.85,
    elevation: 10,
  },
  dragIndicator: {
    width: 40,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 10,
    alignSelf: "center",
    marginBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 15,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginVertical: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    color: "#555",
  },
  labelFinal: {
    fontSize: 18,
    fontWeight: "700",
  },
  value: {
    fontSize: 16,
    fontWeight: "500",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
  cancelButton: {
    flex: 0.48,
    backgroundColor: "#f1f1f1",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmButton: {
    flex: 0.48,
    backgroundColor: "#6C63FF",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "600",
  },
  confirmButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  animationWrapper: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
  },
  lottie: {
    width: 220,
    height: 220,
  },
  successText: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 15,
  },
  discountText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF6B6B", // red-ish for emphasis
  },

  discountAmountText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF6B6B",
  },

  totalRow: {
    borderTopWidth: 1,
    borderColor: "#ddd",
    paddingTop: 8,
    marginTop: 8,
  },

  totalPriceText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4CAF50",
  },
});
