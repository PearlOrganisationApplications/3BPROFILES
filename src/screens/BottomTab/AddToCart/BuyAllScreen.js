import React, { useContext, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { ThemeContext } from "../../../constants/Context";
import LottieView from "lottie-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather, AntDesign } from "@expo/vector-icons";

import ShippingAddressesModal from "../../../components/ShippingAddressesModal";
import ShippingAddressModal from "../Settings/ShippingAddress/ShippingAddressListScreen";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchUserProfile } from "../../../api/userProfile";
import { placeOrder } from "../../../api/placeOrder";
import { t } from "../../../Language/translation/translatelang";
import { Dimensions } from "react-native";
const { width: screenWidth } = Dimensions.get("window");

export default function BuyAllScreen({ route, navigation }) {
  const { cartItems } = route.params;
  const { colors } = useContext(ThemeContext);

  const [showAnimation, setShowAnimation] = useState(false);
  const [animationType, setAnimationType] = useState("success");
  const [grandTotal, setGrandTotal] = useState(0);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [shownallshippingModal, setShownallshippingModal] = useState(false);
  const [shippingModal, setShippingModal] = useState(false);
  const [userId, setUserId] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedColorImages, setSelectedColorImages] = useState({});
  const [selectedCompanies, setSelectedCompanies] = useState({});
  const [gstNumber, setGstNumber] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // console.log("🔴 Buy All Product in Cart : ", cartItems);

  useEffect(() => {
    let total = 0;
    cartItems.forEach((item) => {
      let pricePerItem = item.finalPricePerBox;

      if (item?.type === "other-category") {
        const selectedCompany = selectedCompanies[item._id];
        const selectedMaterial = item.selectedMaterial || {};
        const originalPrice = selectedMaterial.price || 0;
        const discount = selectedMaterial.discount || 0;

        const discountedPrice = discount
          ? originalPrice - (originalPrice * discount) / 100
          : originalPrice;

        pricePerItem = discountedPrice;
      }

      total += pricePerItem * item.quantity;
    });

    setGrandTotal(total);
  }, [cartItems, selectedCompanies, selectedColorImages]);

  useFocusEffect(
    useCallback(() => {
      loadUserProfile();
    }, [])
  );

  const loadUserProfile = async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) return setAddresses([]);

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;
      if (!id) return setAddresses([]);

      setUserId(id);
      const profile = await fetchUserProfile(id);
      if (profile?.user?.shippingAddresses?.length > 0) {
        const addressData = profile.user.shippingAddresses.map((addr) => ({
          id: addr._id,
          label: addr.addressType || "Shipping Address",
          address: addr.detailedAddress,
          phone: addr.phone,
          name: addr.name,
        }));
        setAddresses(addressData);
        const gstValue = profile?.user?.gstin || null;
        setGstNumber(gstValue);
      } else {
        setAddresses([]);
      }
    } catch (error) {
      Alert.alert("Error", error?.message || "Failed to load user profile");
    }
  };

  const generateOrderPayload = (cartItems) => {
    return cartItems.map((item) => {
      const isOtherCategory = item?.type === "other-category";
      const selected = selectedColorImages[item._id];

      const basePayload = {
        productId: item._id,
        quantity: item.quantity || 1,
      };

      if (isOtherCategory) {
        return {
          ...basePayload,
          productName: item.productName,
          modelNo: item.modelNo || "",
          materialName:
            item.selectedMaterial?.name || item.materials?.[0]?.name || "",
          priceAtPurchase: item.selectedMaterial?.price || 0,
          totalPieces: item.pieces || 0,
          companyName:
            selectedCompanies[item._id] || item.companies?.[0]?.name || "",
          // type: "other-category",
        };
      } else {
        return {
          ...basePayload,
          // productName: item.name,
          price: item.finalPricePerBox || 0,
          priceAtPurchase: item.finalPricePerBox || item.finalPrice || 0,
          totalPieces: item.totalPiecesPerBox || 0,
          selectedColorImage: selected || item.colorImageMap?.[0],
          // materialName: item.materialName || "",
          // companyName: item.companyName || "",
          // modelNo: item.modelNo || "",
          // type: "normal",
        };
      }
    });
  };

  const calculateGrandTotal = (cartItems) => {
    return cartItems.reduce((total, item) => {
      const price =
        item.type === "other-category"
          ? item.selectedMaterial?.price || 0
          : item.finalPricePerBox || item.finalPrice || 0;

      const quantity = item.quantity || 1;
      return total + price * quantity;
    }, 0);
  };

  const handleConfirm = async () => {
    if (!userId || !selectedAddress) {
      Alert.alert(
        t("Select Shipping Address"),
        t("Please choose a shipping address before proceeding")
      );
      return;
    }

    // GST must be present and valid format
    const gstRegex =
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/;

    // if (!gstNumber || !gstRegex.test(gstNumber)) {
    //   Alert.alert(
    //     t("Invalid GST"),
    //     t("Please enter a valid GST number before proceeding")
    //   );
    //   return;
    // }

    const finalPayload = {
      userId: userId,
      shippingAddressId: selectedAddress.id,
      gstNumber: gstNumber,
      items: generateOrderPayload(cartItems),
      totalPrice: Math.round(calculateGrandTotal(cartItems)),
    };

    console.log("✅ Order Payload:", JSON.stringify(finalPayload, null, 2));

    try {
      setLoading(true);
      const result = await placeOrder(finalPayload);
      setAnimationType("success");
      setShowAnimation(true);

      // remove all item from cart
      await AsyncStorage.removeItem("cart");

      setTimeout(() => {
        setShowAnimation(false);
        navigation.goBack();
      }, 3000);
    } catch (error) {
      console.error("❌ Order failed:", error);
      setError(error?.message || "Order placement failed");
      setAnimationType("error");
      setShowAnimation(true);
    } finally {
      setLoading(false);
      setTimeout(() => {
        setShowAnimation(false);
        navigation.goBack();
      }, 3000);
    }
  };

  const handleCancel = () => navigation.goBack();

  if (showAnimation) {
    return (
      <View
        style={[styles.animContainer, { backgroundColor: colors.background }]}
      >
        <LottieView
          source={
            animationType === "success"
              ? require("../../../../assets/animation/successful.json")
              : require("../../../../assets/animation/cancekproduct.json")
          }
          autoPlay
          loop
          style={{ width: 400, height: 400 }}
        />
        <Text style={{ color: colors.text, marginTop: 20, fontSize: 16 }}>
          {animationType === "success"
            ? t("Purchase Successful!")
            : error || t("Something went wrong!")}
        </Text>
      </View>
    );
  }

  return (
    <>
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.header}>
          <Feather name="clipboard" size={24} color={colors.buttonBackground} />
          <Text style={[styles.heading, { color: colors.text }]}>
            {t("Order Summary")}
          </Text>
        </View>

        <FlatList
          data={cartItems}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingBottom: 80 }}
          renderItem={({ item }) => {
            const itemTotal = item.finalPricePerBox * item.quantity;

            if (item?.type === "other-category") {
              const { selectedMaterial = {}, selectedCompany } = item;
              const originalPrice = selectedMaterial.price || 0;
              const discount = selectedMaterial.discount || 0;

              const discountedPrice = discount
                ? originalPrice - (originalPrice * discount) / 100
                : originalPrice;

              const itemTotal = discountedPrice * item.quantity;

              return (
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                  <Image
                    source={
                      item.displayImage
                        ? { uri: item.displayImage }
                        : require("../../../../assets/images/Common/no-image.png")
                    }
                    style={styles.cardImage}
                  />

                  <Text style={[styles.productName, { color: colors.text }]}>
                    {item.productName}
                  </Text>
                  {item.companies.length > 0 && (
                    <>
                      <Text
                        style={[
                          styles.meta,
                          { color: colors.text, marginTop: 8 },
                        ]}
                      >
                        Companies
                      </Text>
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          marginVertical: 8,
                        }}
                      >
                        {item.companies.map((company, index) => {
                          return (
                            <TouchableOpacity
                              key={index}
                              onPress={() => {
                                setSelectedCompanies((prev) => ({
                                  ...prev,
                                  [item._id]: company.name,
                                }));
                              }}
                              style={{
                                borderWidth:
                                  selectedCompanies[item._id] === company.name
                                    ? 2
                                    : 1,
                                borderColor:
                                  selectedCompanies[item._id] === company.name
                                    ? colors.buttonBackground
                                    : "#ccc",
                                borderRadius: 8,
                                margin: 4,
                                padding: 4,
                                alignItems: "center",
                                width: 80,
                              }}
                            >
                              {company.logo?.url && (
                                <Image
                                  source={
                                    company.logo?.url
                                      ? {
                                          uri:
                                            company.logo?.url || company.logo,
                                        }
                                      : require("../../../../assets/images/Common/no-image.png")
                                  }
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 4,
                                    marginBottom: 4,
                                  }}
                                />
                              )}
                              <Text
                                style={{
                                  color: colors.text,
                                  fontSize: 12,
                                  textAlign: "center",
                                }}
                              >
                                {company.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </>
                  )}

                  {selectedMaterial?.name && (
                    <View style={styles.metaSection}>
                      <Text style={[styles.meta, { color: colors.text }]}>
                        {t("Material")}:
                      </Text>
                      <Text style={[styles.meta, { color: colors.text }]}>
                        {selectedMaterial.name}
                      </Text>
                      {selectedMaterial.materialImage && (
                        <Image
                          source={{ uri: selectedMaterial?.materialImage }}
                          style={styles.smallImage}
                        />
                      )}
                    </View>
                  )}

                  {item.pieces > 0 && (
                    <View style={styles.metaSection}>
                      <Text style={[styles.meta, { color: colors.text }]}>
                        {t("piece")}:
                      </Text>
                      <Text style={[styles.meta, { color: colors.text }]}>
                        {item.pieces} piece/package
                      </Text>
                    </View>
                  )}

                  <View style={styles.metaSection}>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {t("Price")}:
                    </Text>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      ₹ {originalPrice}
                    </Text>
                  </View>

                  {discount > 0 && (
                    <>
                      <View style={styles.metaSection}>
                        <Text style={[styles.meta, { color: "red" }]}>
                          {t("Discount")}:
                        </Text>
                        <Text style={[styles.meta, { color: "red" }]}>
                          {discount}%
                        </Text>
                      </View>

                      <View style={styles.metaSection}>
                        <Text style={[styles.meta, { color: colors.text }]}>
                          {t("Price After Discount")}:
                        </Text>
                        <Text style={[styles.meta, { color: colors.text }]}>
                          ₹ {discountedPrice}
                        </Text>
                      </View>
                    </>
                  )}

                  <View style={styles.metaSection}>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {t("Quantity")}:
                    </Text>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {item.quantity}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.finalSection,
                      { borderTopColor: colors.dot },
                    ]}
                  >
                    <Text style={[styles.finalLabel, { color: colors.text }]}>
                      {t("Total Price")}:
                    </Text>
                    <Text
                      style={[
                        styles.finalPrice,
                        { color: colors.buttonBackground },
                      ]}
                    >
                      ₹ {itemTotal}
                    </Text>
                  </View>
                </View>
              );
            }

            // ----------------------
            // Normal product rendering
            // ----------------------

            const colorMap = item.colorImageMap || {};
            const colorKeys = Object.keys(colorMap);
            const defaultKey = colorKeys[0];
            const selectedKey =
              selectedColorImages[item._id]?.key || defaultKey;
            const selectedImageObj = colorMap[selectedKey];

            return (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, shadowColor: colors.text },
                ]}
              >
                <Image
                  source={
                    selectedColorImages[item._id]?.image?.url ||
                    item?.images?.[0]?.url
                      ? {
                          uri:
                            selectedColorImages[item._id]?.image?.url ||
                            item?.images?.[0]?.url,
                        }
                      : require("../../../../assets/images/Common/no-image.png")
                  }
                  style={styles.cardImage}
                />

                <Text style={[styles.productName, { color: colors.text }]}>
                  {item.name}
                </Text>

                {colorKeys.length > 0 && (
                  <View style={{ marginTop: 8 }}>
                    <Text
                      style={{
                        color: colors.text,
                        fontWeight: "600",
                        marginBottom: 6,
                      }}
                    >
                      {t("Colors")}
                    </Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                      {colorKeys.map((key) => {
                        const imageObj = colorMap[key];
                        if (!imageObj?.url) return null;

                        const isSelected =
                          selectedColorImages[item._id]?.key === key;

                        return (
                          <TouchableOpacity
                            key={key}
                            onPress={() =>
                              setSelectedColorImages((prev) => ({
                                ...prev,
                                [item._id]: { key, image: imageObj },
                              }))
                            }
                            style={{
                              borderWidth: isSelected ? 2 : 1,
                              borderColor: isSelected
                                ? colors.buttonBackground
                                : "#ccc",
                              padding: 2,
                              borderRadius: 6,
                              margin: 4,
                              width: 60,
                              height: 60,
                              justifyContent: "center",
                              alignItems: "center",
                              backgroundColor: "#f0f0f0",
                            }}
                          >
                            <Image
                              source={
                                imageObj.url
                                  ? { uri: imageObj.url }
                                  : require("../../../../assets/images/Common/no-image.png")
                              }
                              style={{ width: 50, height: 50, borderRadius: 4 }}
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                <View style={styles.detailsSection}>
                  <View style={styles.metaSection}>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {t("Quantity")}:
                    </Text>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {item.quantity}
                    </Text>
                  </View>
                  <View style={styles.metaSection}>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {t("MRP Per Box")}:
                    </Text>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      ₹ {item.originalMRP}
                    </Text>
                  </View>
                  <View style={styles.metaSection}>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {t("Price Per Piece")}:
                    </Text>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      ₹ {item.pricePerPiece}
                    </Text>
                  </View>
                  <View style={styles.metaSection}>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {t("Total Pieces Per Box")}:
                    </Text>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {item.totalPiecesPerBox}
                    </Text>
                  </View>
                  {item.discount > 0 && (
                    <View style={styles.metaSection}>
                      <Text style={[styles.meta, { color: "red" }]}>
                        {t("Discount")}: :
                      </Text>
                      <Text style={[styles.meta, { color: "red" }]}>
                        {item.discount}%
                      </Text>
                    </View>
                  )}
                  <View style={styles.metaSection}>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {t("Price Per Box")}: :
                    </Text>
                    <Text style={[styles.meta, { color: colors.text }]}>
                      ₹ {item.finalPricePerBox}
                    </Text>
                  </View>
                </View>

                <View
                  style={[styles.finalSection, { borderTopColor: colors.dot }]}
                >
                  <Text style={[styles.finalLabel, { color: colors.text }]}>
                    {t("Total Price")}
                  </Text>
                  <Text
                    style={[
                      styles.finalPrice,
                      { color: colors.buttonBackground },
                    ]}
                  >
                    ₹ {itemTotal}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        <TouchableOpacity
          style={[styles.shippingBox, { backgroundColor: colors.modal }]}
          onPress={() => setShownallshippingModal(true)}
        >
          <View style={styles.shippingHeader}>
            <Text style={[styles.shippingTitle, { color: colors.text }]}>
              {t("Select Shipping Address")}
            </Text>
            <AntDesign name="down" size={20} color={colors.text} />
          </View>
          <Text style={styles.shippingText}>
            {selectedAddress
              ? selectedAddress.address
              : t("No addresses found")}
          </Text>
        </TouchableOpacity>
        {/* <View
          style={[
            styles.detailRow,
            {
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 12,
              borderRadius: 10,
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
        <View style={[styles.summaryContainer, { borderColor: colors.card }]}>
          <Text style={[styles.totalLabel, { color: colors.text }]}>
            {t("Grand Total")}:
          </Text>
          <Text
            style={[styles.totalAmount, { color: colors.buttonBackground }]}
          >
            ₹ {grandTotal}
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.btn,
              { borderWidth: 1, borderColor: colors.buttonBackground },
            ]}
            onPress={handleCancel}
          >
            <Text style={[styles.btnText, { color: colors.buttonBackground }]}>
              {t("Cancel")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.buttonBackground }]}
            onPress={handleConfirm}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.btnText}>{t("Confirm Purchase")}</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {shownallshippingModal && (
        <ShippingAddressesModal
          onClose={() => setShownallshippingModal(false)}
          visible={shownallshippingModal}
          addresses={addresses}
          onSelectAddress={(selectedAddress) =>
            setSelectedAddress(selectedAddress)
          }
        />
      )}

      {shippingModal && (
        <ShippingAddressModal onClose={() => setShippingModal(false)} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 12, paddingTop: 10 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 12,
  },
  heading: { fontSize: 22, fontWeight: "700" },
  card: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  cardImage: {
    width: "100%",
    height: 160,
    borderRadius: 12,
    resizeMode: "cover",
    marginBottom: 10,
  },
  productName: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  detailsSection: { marginBottom: 10 },
  metaSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  meta: { fontSize: 15, fontWeight: "500" },
  finalSection: {
    borderTopWidth: 1,
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  finalLabel: { fontSize: 14, fontWeight: "600" },
  finalPrice: { fontSize: 16, fontWeight: "bold" },
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderTopWidth: 1,
  },
  totalLabel: { fontSize: 16, fontWeight: "600" },
  totalAmount: { fontSize: 16, fontWeight: "bold" },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: screenWidth * 0.012,
    gap: screenWidth * 0.02,
  },

  btn: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 2,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    maxWidth: screenWidth * 0.46,
  },

  btnText: {
    fontWeight: "600",
    fontSize: screenWidth < 350 ? 11 : screenWidth < 400 ? 12 : 13,
    color: "#fff",
    textAlign: "center",
    numberOfLines: 1,
    adjustsFontSizeToFit: true,
    minimumFontScale: 0.7,
  },

  animContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  shippingBox: {
    padding: 12,
    borderRadius: 10,
    marginVertical: 12,
    elevation: 2,
  },
  shippingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  shippingTitle: { fontSize: 16, fontWeight: "600" },
  shippingText: { fontSize: 14, color: "#666" },
  smallImage: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginLeft: 8,
  },
});
