import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AntDesign from "@expo/vector-icons/AntDesign";
import { ScrollView } from "react-native";
import Images from "../../constants/Data/Images.json";
import { ThemeContext } from "../../constants/Context";
import ImageCarousel from "../../components/OtherCategoryProducts/ImageCarousel";
import CompanySection from "../../components/OtherCategoryProducts/CompanySection";
import RelatedProducts from "../../components/OtherCategoryProducts/RelatedProducts";
import BuyOtherCatProductModal from "../../components/OtherCategoryProducts/BuyOtherCatProductModal";
import ShippingAddressesModal from "../../components/ShippingAddressesModal";
import { fetchUserProfile } from "../../api/userProfile";
import Toast from "react-native-toast-message";
import { t } from "../../Language/translation/translatelang";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

const FAVORITE_KEY = "favorite";

export default function OtherCategoryProducts({ route }) {
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);
  const [avaiable, setAvaiable] = React.useState(false);
  const [userId, setUserId] = useState(null);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [selectedData, setSelectedData] = useState(null);
  const [shownallshippingModal, setShownAllShippingModal] = useState(false);
  const [selectAddress, setSelectedAddress] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [gstNumber, setGstNumber] = useState(null);

  // 👉 Getting user Current Address
  const shippingAddressesId = selectAddress?.id;

  // console.log("Selected Shippind address id : ", selectAddress);

  const { data } = route.params;

  const [selectedMaterial, setSelectedMaterial] = useState(
    data.materials?.[0] || null
  );

  const [selectedCompany, setSelectedCompany] = useState(
    data.companies?.[0] || null
  );

  // ? Check if Favorite and load User Profile
  useEffect(() => {
    loadCartQuantity();
    loadUserProfile();
    checkIfFavorite();
  }, []);

  const checkIfFavorite = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(FAVORITE_KEY);
      const favorites = jsonValue ? JSON.parse(jsonValue) : [];
      const exists = favorites.some((fav) => fav._id === data._id);
      setAvaiable(exists);
    } catch (e) {
      console.error("Failed to check favorite:", e);
    }
  };

  const loadUserProfile = async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");

      if (!storedInfo) {
        setAddresses([]);
        setLoading(false);
        return;
      }

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;

      if (!id) {
        setAddresses([]);
        setLoading(false);
        return;
      }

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
        const gstValue = profile?.user?.gstin || null;
        setGstNumber(gstValue);
        setAddresses(addressData);
      } else {
        setAddresses([]);
      }
    } catch (error) {
      Alert.alert("Error", error?.message || t("Failed to load user profile"));
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = () => {
    if (!selectAddress?.id) {
      Alert.alert(
        t("Shipping Address"),
        t("Please choose a shipping address before proceeding")
      );
      return;
    }

    const purchaseData = {
      userId,
      productId: data._id,
      gstnumber: gstNumber,
      shippingAddressId: shippingAddressesId,
      pieces: data?.pieces,
      productName: data.productName,
      prductImage: data?.images?.[0]?.url,
      // materialId: selectedMaterial?.materialName,
      materialName: selectedMaterial?.materialName,
      modelNo: data.modelNo,
      price: selectedMaterial?.price,
      discount: selectedMaterial?.discountPercentage,
      quantity,
      selectedSize,
      company: selectedCompany?.name,
    };

    setSelectedData(purchaseData);
    setConfirmModalVisible(true);
  };
  const increaseQuantity = async () => {
    const newQty = quantity + 1;
    setQuantity(newQty);
    await updateQuantityInCart(newQty);
  };

  const decreaseQuantity = async () => {
    if (quantity > 1) {
      const newQty = quantity - 1;
      setQuantity(newQty);
      await updateQuantityInCart(newQty);
    }
  };

  const updateQuantityInCart = async (newQty) => {
    try {
      const cartData = await AsyncStorage.getItem("cart");
      let cart = cartData ? JSON.parse(cartData) : [];

      const existingProductIndex = cart.findIndex(
        (item) => item._id === data._id
      );

      if (existingProductIndex >= 0) {
        cart[existingProductIndex].quantity = newQty;
        await AsyncStorage.setItem("cart", JSON.stringify(cart));

        // Refresh cart screen
        route?.params?.refreshCart?.();
      }
    } catch (err) {
      console.error("Failed to update cart quantity", err);
    }
  };

  const handleMaterialSelect = (material) => {
    setSelectedMaterial(material);
  };

  const handleCompanySelect = (company) => {
    setSelectedCompany(company);
  };

  const loadCartQuantity = async () => {
    try {
      const cartData = await AsyncStorage.getItem("cart");
      const cart = cartData ? JSON.parse(cartData) : [];

      const currentProduct = cart.find((item) => item._id === data._id);
      if (currentProduct) {
        setQuantity(currentProduct.quantity);
      } else {
        setQuantity(1); // default if not in cart
      }
    } catch (err) {
      console.error("Failed to load quantity from cart", err);
    }
  };

  //   ❤ toggle wishlist
  const toggleFavorite = async () => {
    try {
      const firstMaterial = data?.materials?.[0];
      const firstImage = data?.images?.[0]?.url;

      const productToSave = {
        ...data,
        selectedMaterial: firstMaterial
          ? {
              name: firstMaterial.materialName,
              price: firstMaterial.price,
            }
          : null,
        displayImage: firstImage || null,
        type: "other-category",
      };

      const jsonValue = await AsyncStorage.getItem(FAVORITE_KEY);
      let favorites = jsonValue ? JSON.parse(jsonValue) : [];
      const exists = favorites.some((fav) => fav._id === data._id);

      if (exists) {
        favorites = favorites.filter((fav) => fav._id !== data._id);
      } else {
        favorites.push(productToSave);
      }

      await AsyncStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites));
      setAvaiable(!exists);

      Toast.show({
        type: exists ? "info" : "success",
        text1: exists ? "Removed from Wishlist" : "Added to Wishlist",
        visibilityTime: 2000,
      });
    } catch (e) {
      console.error("Failed to toggle favorite:", e);
    }
  };

  const handleAddToCart = async () => {
    try {
      const cartData = await AsyncStorage.getItem("cart");
      let cart = cartData ? JSON.parse(cartData) : [];

      const productToAdd = {
        ...data,
        selectedMaterial: selectedMaterial
          ? {
              name: selectedMaterial.materialName,
              price: selectedMaterial.price,
            }
          : null,
        displayImage: data?.images?.[0]?.url || null,
        quantity: quantity,
        selectedSize: selectedSize,
        selectedCompany: selectedCompany?.name || null,
        type: "other-category",
      };

      const existingProductIndex = cart.findIndex(
        (item) => item._id === data._id
      );

      if (existingProductIndex >= 0) {
        cart[existingProductIndex].quantity = quantity;
      } else {
        cart.push(productToAdd);
      }

      await AsyncStorage.setItem("cart", JSON.stringify(cart));

      // Refresh Cart screen if callback exists
      route?.params?.refreshCart?.();

      Toast.show({
        type: "success",
        text1: "Added to cart successfully",
        visibilityTime: 2500,
      });
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <ImageCarousel data={data?.images} />

        {/* 🔴 Products Details  */}
        <View style={styles.product_details_container}>
          <Text style={styles.title}>{data?.productName}</Text>

          {data?.pieces && (
            <View style={styles.row}>
              <Text style={styles.label}>{t("Pieces")}</Text>
              <Text style={styles.value}>
                {data?.pieces}/{t("package")}
              </Text>
            </View>
          )}

          <View style={styles.row}>
            <Text style={styles.label}>{t("Price")}</Text>
            <Text style={styles.value}>₹{selectedMaterial?.price || 0}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>{t("Company")}</Text>
            <Text style={styles.value}>
              {selectedCompany?.name || "3BPROFILES"}
            </Text>
          </View>

          <Text style={styles.subheading}>{t("Size")}</Text>
          <View style={styles.sizeRow}>
            {Array.isArray(data.size) ? (
              data.size.map((sizeItem, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.sizeBox,
                    selectedSize === sizeItem && styles.activeSizeBox,
                  ]}
                  onPress={() => setSelectedSize(sizeItem)}
                >
                  <Text
                    style={[
                      styles.sizeText,
                      selectedSize === sizeItem && styles.activeText,
                    ]}
                  >
                    {sizeItem}
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <TouchableOpacity
                style={[
                  styles.sizeBox,
                  selectedSize === data.size && styles.activeSizeBox,
                ]}
                onPress={() => setSelectedSize(data.size)}
              >
                <Text
                  style={[
                    styles.sizeText,
                    selectedSize === data.size && styles.activeText,
                  ]}
                >
                  {data.size}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.subheading}>{t("Quantity")}</Text>
          <View style={styles.quantityRow}>
            <TouchableOpacity style={styles.qtyBtn} onPress={decreaseQuantity}>
              <Text style={{ fontSize: 20, color: "#555" }}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qty}>{quantity}</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={increaseQuantity}>
              <Text style={{ fontSize: 20, color: "#555" }}>+</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.subheading}>{t("Material")}</Text>
          <View style={styles.materialRow}>
            {data.materials?.map((material, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleMaterialSelect(material)}
              >
                <Image
                  source={{ uri: material.materialImage?.url }}
                  style={[
                    styles.materialImage,
                    selectedMaterial?.materialName === material.materialName &&
                      styles.selectedMaterial,
                  ]}
                />
                <Text style={styles.materialText}>{material.materialName}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 🔴 Sub Companies */}
          <CompanySection
            companies={data.companies}
            onSelectCompany={handleCompanySelect}
            selectedCompany={selectedCompany}
          />

          <View
            style={{
              marginTop: 20,
              padding: 15,
              backgroundColor: colors.modal,
              //   borderRadius: 10,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.text,
                marginBottom: 10,
              }}
            >
              {t("Product Details")}
            </Text>

            <View
              style={{
                flexDirection: "row",
                marginBottom: 8,
              }}
            >
              <Text
                style={{ fontSize: 13, color: colors.text, lineHeight: 18 }}
              >
                {data?.details}
              </Text>
            </View>
          </View>

          {/* Shipping Address */}
          <TouchableOpacity
            style={[styles.shippingBox, { backgroundColor: colors.modal }]}
            onPress={() => setShownAllShippingModal(true)}
          >
            <View style={styles.shippingHeader}>
              <Text style={[styles.shippingTitle, { color: colors.text }]}>
                {t("Select Shipping Address")}
              </Text>
              <TouchableOpacity>
                <AntDesign name="down" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.shippingText}>
              {selectAddress && selectAddress?.address}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 🔴 Related Products */}
        {/* <RelatedProducts /> */}
      </ScrollView>

      {/* 🔴 Bottom Bar of the Screen */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.wishlistBtn} onPress={toggleFavorite}>
          <AntDesign
            name={avaiable ? "heart" : "hearto"}
            size={22}
            color="red"
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.addToCartBtn} onPress={handleAddToCart}>
          <Text style={styles.addToCartText}>{t("Add to cart")}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.buyNowBtn} onPress={handleBuyNow}>
          <Text style={styles.buyNowText}>{t("Buy Now")}</Text>
        </TouchableOpacity>
      </View>

      <BuyOtherCatProductModal
        visible={confirmModalVisible}
        onClose={() => setConfirmModalVisible(false)}
        data={selectedData}
      />

      {/* 🔴 Select Shipping Address  */}

      {shownallshippingModal && (
        <ShippingAddressesModal
          onClose={() => setShownAllShippingModal(false)}
          visible={shownallshippingModal}
          addresses={addresses}
          onSelectAddress={(selectedAddress) => {
            // console.log("Selected Address:", selectedAddress);
            setSelectedAddress(selectedAddress);
          }}
        />
      )}

      <Toast />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  product_details_container: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 6,
  },
  label: {
    fontWeight: "400",
    fontSize: 16,
  },
  input: {},
  value: {
    fontSize: 16,
    color: "#222",
  },
  subheading: {
    marginTop: 18,
    fontWeight: "400",
    fontSize: 16,
    marginBottom: 8,
  },
  sizeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  sizeBox: {
    // borderWidth: 1,
    backgroundColor: "#E5EBFC",
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 3,
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 16,
  },
  qtyBtn: {
    // borderWidth: 1,
    backgroundColor: "#E5EBFC",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
  },
  qty: {
    fontSize: 16,
  },

  materialRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
  },
  materialBox: {},
  materialImage: {
    width: 50,
    height: 50,
    borderRadius: 80,
  },
  materialCircle: {
    width: 20,
    height: 20,
    backgroundColor: "#aaa",
    borderRadius: 10,
    marginRight: 6,

    borderRadius: 80,
  },
  activeSizeBox: {
    backgroundColor: "#6C63FF",
    borderColor: "#6C63FF",
  },
  sizeText: {
    fontSize: 14,
    textAlign: "center",
  },
  activeText: {
    color: "#fff",
  },

  selectedMaterial: {
    borderWidth: 2,
    borderColor: "#6C63FF",
    borderRadius: 80,
  },
  materialText: {
    marginTop: 4,
    textAlign: "center",
    fontSize: 12,
  },

  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: "20%",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#eee",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 999,
  },

  wishlistBtn: {
    padding: 12,
    borderRadius: 12,
  },

  wishlistIcon: {
    width: 20,
    height: 20,
    tintColor: "#000",
  },

  addToCartBtn: {
    flex: 1,
    backgroundColor: "#E5EBFC",
    marginHorizontal: 8,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  addToCartText: {
    color: "#000",
    fontSize: 14,
    fontWeight: "500",
  },

  buyNowBtn: {
    backgroundColor: "#0047FF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },

  buyNowText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },

  shippingBox: {
    backgroundColor: "rgb(241, 241, 241)",
    padding: 10,
    marginTop: 20,
    elevation: 2,
    borderRadius: 10,
  },
  shippingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  shippingTitle: { fontSize: 16, fontWeight: "bold" },
  changeText: { color: "#6C63FF" },
  shippingText: { marginTop: 5, color: "rgb(97, 96, 96)" },
});
