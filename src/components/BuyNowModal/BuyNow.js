import React, { useContext, useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  BackHandler,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import LottieView from "lottie-react-native";
import { placeOrder } from "../../api/placeOrder";
import { ThemeContext } from "../../constants/Context";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { t } from "../../Language/translation/translatelang";

const { height } = Dimensions.get("window");

const BuyNow = ({
  visible,
  setBuyNowModal,
  product,
  selectedColor,
  address,
  userId,
  quantity,
  shippingAddressesId,
  selecedDimension,
  gstNumber,
}) => {
  const [showAnimation, setShowAnimation] = useState(false);
  const [isSuccess, setIsSuccess] = useState(true);
  const { colors } = useContext(ThemeContext);
  const [serverError, setServerError] = useState("");
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  // 🚀 Calculating Total price * quantity
  const totalPrice = (product?.finalPricePerBox * quantity).toFixed(0);

  useEffect(() => {
    const backAction = () => {
      if (visible) {
        setBuyNowModal(false);
        return true; // Prevent default behavior
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [visible]);

  // Extract selected color image info
  const getSelectedColorImageInfo = () => {
    let selectedImageName = null;
    let selectedImageUrl = null;

    if (product?.colorImageMap) {
      for (const [imageName, imageData] of Object.entries(
        product.colorImageMap
      )) {
        if (imageData.id === selectedColor) {
          selectedImageName = imageName;
          selectedImageUrl = imageData.url;
          break;
        }
      }
    }

    return { selectedImageName, selectedImageUrl };
  };

  const { selectedImageName, selectedImageUrl } = getSelectedColorImageInfo();

  const handleConfirm = async () => {
    try {
      setLoading(true);
      const productId = product?._id;

    
      // 🔴 GST must be present and valid format -- Hide for now
      // const gstRegex =
      //   /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/;

      // if (!gstNumber || !gstRegex.test(gstNumber)) {
      //   Alert.alert(
      //     t("Invalid GST"),
      //     t("Please enter a valid GST number before proceeding")
      //   );`
      //   return;
      // }

      const orderPayload = {
        userId: userId,
        shippingAddressId: shippingAddressesId,
        // gstnumber: gstNumber,
        items: [
          {
            productId: productId,
            quantity: quantity,
            color: selectedImageName || "Default",
            price: Number(totalPrice),
            // 🚀 Hide for now
            // mrpPerBox: product?.mrpPerBox,
            // totalPiecesPerBox: product?.totalPiecesPerBox,
            // pricePerPiece: product?.pricePerPiece,
            // finalPricePerBox: product?.finalPricePerBox,
          },
        ],
      };
      console.log("Order placed  BUY NOW 🚀:", orderPayload);

      const result = await placeOrder(orderPayload);

      console.log("Order placed successfully BUY NOW ----->:", result);

      setIsSuccess(true);
      setShowAnimation(true);
      setTimeout(() => {
        setShowAnimation(false);
        setBuyNowModal(false);
      }, 4000);
    } catch (error) {
     console.log("FULL ERROR DETAILS:", error.response ? error.response.data : error);
      setServerError(
        error?.message || "Something Went Wrong. Please Try again later!!"
      );
      setIsSuccess(false);
      setShowAnimation(true);
      setTimeout(() => {
        setShowAnimation(false);
      }, 4000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={() => setBuyNowModal(false)}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.card }]}>
          {showAnimation ? (
            <View style={styles.animationWrapper}>
              <LottieView
                source={
                  isSuccess
                    ? require("../../../assets/animation/successful.json")
                    : require("../../../assets/animation/cancekproduct.json")
                }
                autoPlay
                loop
                style={styles.lottie}
              />
              <Text
                style={[
                  styles.successText,
                  { color: colors.text, textAlign: "center" },
                ]}
              >
                {isSuccess ? t("Purchase Successful!") : serverError}
              </Text>
            </View>
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            >
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View>
                  <View style={styles.dragIndicator} />
                  <Text style={[styles.title, { color: colors.text }]}>
                    {t("Confirm Purchase")}
                  </Text>
                  <Image
                    source={
                      product?.images[0]?.url
                        ? { uri: product?.images[0]?.url }
                        : require("../../../assets/images/Common/no-image.png")
                    }
                    style={{
                      width: "100%",
                      height: 100,
                      objectFit: "contain",
                      alignSelf: "center",
                    }}
                  />
                  <Text style={[styles.name, { color: colors.text }]}>
                    {product?.name}
                  </Text>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: colors.text }]}>
                      {t("MRP Per Box")}
                    </Text>
                    <Text style={[styles.value, { color: colors.text }]}>
                      ₹{product?.mrpPerBox}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: colors.text }]}>
                      {t("Total Pieces Per Box")}
                    </Text>
                    <Text style={[styles.value, { color: colors.text }]}>
                      {product?.totalPiecesPerBox}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: colors.text }]}>
                      {t("Price Per Piece")}
                    </Text>
                    <Text style={[styles.value, { color: colors.text }]}>
                      ₹{product?.pricePerPiece}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: colors.text }]}>
                      {t("Final Price Per Box")}
                    </Text>
                    <Text style={[styles.value, { color: colors.text }]}>
                      ₹{product?.finalPricePerBox}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: colors.text }]}>
                      {t("Quantity")}
                    </Text>
                    <Text style={[styles.value, { color: colors.text }]}>
                      {quantity || "N/A"}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.labelFinal, { color: colors.text }]}>
                      {t("Total Price")}
                    </Text>
                    <Text style={[styles.labelFinal, { color: colors.text }]}>
                      ₹{totalPrice}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: colors.text }]}>
                      {t("Dimensions")}
                    </Text>
                    <Text style={[styles.value, { color: colors.text }]}>
                      {selecedDimension || "N/A"}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: colors.text }]}>
                      {t("Colors")}
                    </Text>
                    {selectedImageUrl ? (
                      <Image
                        source={{ uri: selectedImageUrl }}
                        style={{ width: 50, height: 50, borderRadius: 25 }}
                      />
                    ) : (
                      <Text style={[styles.value, { color: colors.text }]}>
                        N/A
                      </Text>
                    )}
                  </View>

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
                        if (!gstNumber) {
                          navigation.navigate("SettingsScreen");
                        }
                      }}
                      activeOpacity={gstNumber ? 1 : 0.7}
                    >
                      <Text
                        style={{
                          color: "#6C63FF",
                          fontWeight: "700",
                        }}
                      >
                        {gstNumber || t("Add GST Number")}
                      </Text>
                    </TouchableOpacity>
                  </View> */}

                  {/* <View style={styles.detailRow}>
                    <Text style={[styles.label, { color: colors.text }]}>
                      Color Name:
                    </Text>
                    <Text style={[styles.value, { color: colors.text }]}>
                      {selectedColor?.colorName || "N/A"}
                    </Text>
                  </View> */}

                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => setBuyNowModal(false)}
                    >
                      <Text style={styles.cancelButtonText}>{t("Cancel")}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.confirmButton}
                      onPress={handleConfirm}
                      disabled={loading}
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

export default BuyNow;
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.1)",
  },
  container: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 25,
    width: "92%",
    maxHeight: height * 0.85,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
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
    marginBottom: 20,
    textAlign: "center",
    color: "#333",
  },
  name: {
    fontSize: 20,
    fontWeight: "600",
    marginVertical: 15,
    textAlign: "center",
  },
  detailRow: {
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 16,
    color: "#555",
  },
  labelFinal: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  value: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
  },
  colorImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
  cancelButton: {
    flex: 0.48,
    backgroundColor: "#f1f1f1",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmButton: {
    flex: 0.48,
    backgroundColor: "#6C63FF",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "space-between",
  },
  cancelButtonText: {
    color: "#333",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "600",
  },
  confirmButtonText: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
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
    color: "#333",
  },
});
