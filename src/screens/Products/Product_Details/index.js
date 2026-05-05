import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useContext,
} from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  BackHandler,
  Modal,
  Alert,
  Platform,
} from "react-native";

import { Ionicons, Feather } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Dimensions } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { get_all_product } from "../../../Api_fetch/getProduct";
import Toast from "react-native-toast-message";
import { profile } from "../../../Api_fetch/profile";
import BuyNow from "../../../components/BuyNowModal/BuyNow";
import { SafeAreaView } from "react-native-safe-area-context";
import Custom_Select from "../../../components/CustomSelect";
import ShippingAddressModal from "../../BottomTab/Settings/ShippingAddress/ShippingAddressListScreen";
import ShippingAddressesModal from "../../../components/ShippingAddressesModal";
import { fetchUserProfile } from "../../../api/userProfile";
import { ThemeContext } from "../../../constants/Context/index";
import BlurImage from "../../../Elements/BlurImage/BlurImage";
import { t } from "../../../Language/translation/translatelang";
import { useLanguageStore } from "../../../constants/Context/useLanguageStore";
import ImageViewer from 'react-native-image-zoom-viewer';

const FAVORITE_KEY = "favorite";

const loadFavoriteState = async (id) => {
  try {
    const raw = await AsyncStorage.getItem(FAVORITE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return list.some((item) => item._id === id);
  } catch (e) {
    console.error("Failed to load favorites:", e);
    return false;
  }
};

const toggleFavoriteItem = async (data) => {
  try {
    const raw = await AsyncStorage.getItem(FAVORITE_KEY);
    let list = raw ? JSON.parse(raw) : [];

    const exists = list.some((item) => item._id === data._id);
    list = exists
      ? list.filter((item) => item._id !== data._id)
      : [...list, data];

    await AsyncStorage.setItem(FAVORITE_KEY, JSON.stringify(list));
    return !exists;
  } catch (e) {
    console.error("Failed to toggle favorite:", e);
    return false;
  }
};

const ProductDetailScreen = ({ route, navigation }) => {
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [avaiable, setAvaiable] = React.useState(false);
  const [products, setProducts] = useState([]);
  const [selectedColor, setSelectedColor] = useState(null);
  const [address, setAddress] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [editableAddress, setEditableAddress] = useState("");
  const [buyNowModal, setBuyNowModal] = useState(false);
  const [selectDimensionModal, setSelectDimensionModal] = useState(false);
  const [selecedDimension, setSelecedDimension] = useState(null);
  const [selecedModalNumbers, setSelecedModalNumbers] = useState(null);
  const [modalNumber, setModalNumber] = useState(false);
  const [cardData, setCardData] = useState([]);
  const [shippingModal, setShippingModal] = useState(false);
  const [shownallshippingModal, setShownallshippingModal] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [userId, setUserId] = useState(null);
  const [selectAddress, setSelectedAddress] = useState(null);
  const defaultHomeAddress = addresses.find((addr) => addr.label === "Home");
  const [gstNumber, setGstNumber] = useState(null);
  const { language } = useLanguageStore();

  //  Getting user Current Address
  const customSelectedAddres = selectAddress?.address || defaultHomeAddress;
  const shippingAddressesId =
    customSelectedAddres?.id || defaultHomeAddress?.id;

  const screenWidth = Dimensions.get("window").width;
  const { data } = route.params;

  const originalPrice =
    data?.discountPercentage > 0
      ? Math.round(data.finalPricePerBox / (1 - data.discountPercentage / 100))
      : data.finalPricePerBox;

  const getProfileData = async () => {
    try {
      const rs = await profile();
      const userAddress = rs?.user?.address;
      setAddress(userAddress);
      setEditableAddress(userAddress);
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  useEffect(() => {
    setSelecedDimension(data?.dimensions?.[0]);
    setSelecedModalNumbers(data?.modelNumbers?.[0]);
    getProfileData();
    (async () => {
      const fav = await loadFavoriteState(data._id);
      setAvaiable(fav);
    })();
  }, [data._id]);

  const getProducts = async () => {
    try {
      // Only fetch if really needed, or remove this call entirely
      // since you already have the product data from route.params
      // const rs_product = await get_all_product(null, language);
      // If you don't need this data, just remove this function call
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      // Removed getProducts() call to prevent CursorWindow error
      handleProductCartData();
    }, [])
  );

  const toggleFavorite = async () => {
    const newState = await toggleFavoriteItem(data);
    setAvaiable(newState);
  };

  useFocusEffect(
    useCallback(() => {
      loadUserProfile();
    }, [])
  );

  const loadUserProfile = async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");

      if (!storedInfo) {
        setAddresses([]);
        return;
      }

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;

      if (!id) {
        setAddresses([]);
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
    }
  };

  const handleProductCartData = async () => {
    try {
      const productJSON = await AsyncStorage.getItem("cart");
      const cartData = productJSON != null ? JSON.parse(productJSON) : [];

      const filterdata = cartData.filter((item) => item._id === data._id);
      setCardData(filterdata[0]);
    } catch (error) {
      console.log("Error loading cart data:", error);
    }
  };

  const addToCart = async () => {
    try {
      const cartData = await AsyncStorage.getItem("cart");
      let cart = cartData ? JSON.parse(cartData) : [];

      const existingProductIndex = cart.findIndex(
        (item) => item._id === data._id
      );

      if (existingProductIndex >= 0) {
        cart[existingProductIndex].quantity += 1;
      } else {
        const essentialData = {
          _id: data._id,
          name: data.name,
          finalPricePerBox: data.finalPricePerBox,
          pricePerPiece: data.pricePerPiece,
          totalPiecesPerBox: data.totalPiecesPerBox,
          discountPercentage: data.discountPercentage,
          mrpPerBox: data.mrpPerBox,
          images: data.images?.slice(0, 1),
          dimensions: data.dimensions,
          modelNumbers: data.modelNumbers,
          colors: data.colors,
          about: data.about,
          quantity: 1,
        };
        cart.push(essentialData);
      }

      await AsyncStorage.setItem("cart", JSON.stringify(cart));
      await handleProductCartData();
      Toast.show({
        type: "success",
        text1: t("Add to cart successfully"),
        visibilityTime: 2500,
      });
    } catch (error) {
      console.error("Failed to add to cart:", error);
      Alert.alert("Error", t("Failed to add item to cart"));
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (!flatListRef.current || !data?.images?.length) return;

      const nextIndex = (currentIndex + 1) % data.images?.length;

      flatListRef.current.scrollToIndex({
        index: nextIndex,
        animated: true,
      });

      setCurrentIndex(nextIndex);
    }, 3000);

    return () => clearInterval(interval);
  }, [currentIndex, data?.images?.length]);

  useEffect(() => {
    const backAction = () => {
      if (modalVisible) {
        setModalVisible(false);
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [modalVisible]);

  const updateQuantity = async (item, change) => {
    try {
      const productJSON = await AsyncStorage.getItem("cart");
      let cart = productJSON != null ? JSON.parse(productJSON) : [];

      let itemExists = false;

      cart = cart.map((product) => {
        if (product._id === item._id) {
          itemExists = true;
          return {
            ...product,
            quantity: Math.max(1, product.quantity + change),
          };
        }
        return product;
      });

      if (!itemExists && change > 0) {
        // Store only essential data
        const essentialData = {
          _id: item._id,
          name: item.name,
          finalPricePerBox: item.finalPricePerBox,
          pricePerPiece: item.pricePerPiece,
          totalPiecesPerBox: item.totalPiecesPerBox,
          discountPercentage: item.discountPercentage,
          mrpPerBox: item.mrpPerBox,
          images: item.images?.slice(0, 1),
          dimensions: item.dimensions,
          modelNumbers: item.modelNumbers,
          colors: item.colors,
          about: item.about,
          quantity: Math.max(1, change),
        };
        cart.push(essentialData);
      }

      await AsyncStorage.setItem("cart", JSON.stringify(cart));
      await handleProductCartData();
    } catch (error) {
      console.log("Error updating quantity:", error);
      Alert.alert("Error", t("Failed to update quantity"));
    }
  };

  // Render Single Image when color selected
  const renderSelectedImage = () => {
    const matchedImage = data?.images.find((img) => img.id === selectedColor);
    if (!matchedImage) return null;

    return (
      <TouchableOpacity
        style={styles.carouselItem}
        onPress={() => {
          setSelectedImage(matchedImage.url);
          setModalVisible(true);
        }}
      >
        <Image
          source={{ uri: matchedImage.url }}
          style={styles.carouselImage}
          onError={(e) => console.log(e.nativeEvent)}
        />
      </TouchableOpacity>
    );
  };

  // Render Carousel Item for default
const renderCarouselItem = ({ item }) => (
  <TouchableOpacity
    style={styles.carouselItem}
    onPress={() => {
      setSelectedImage(item.url);
      setModalVisible(true);
    }}
  >
    <BlurImage
      source={
        item?.url
          ? { uri: item.url }
          : require("../../../../assets/images/Common/no-image.png")
      }
      style={styles.carouselImage}
      // Agar BlurImage custom component hai, to resizeMode prop check karein
      resizeMode="contain" 
    />
  </TouchableOpacity>
);

  const handleBuyNowPress = () => {
    if (selectAddress) {
      setBuyNowModal(true);
    } else {
      Alert.alert(
        t("Missing Address"),
        t("Please choose a shipping address before proceeding")
      );
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["left", "right", "bottom"]}
    >
      <View
        style={{ position: "absolute", top: 0, right: 0, left: 0, zIndex: 999 }}
      >
        <Toast position="top" />
      </View>

      <ScrollView>
        {/* Image Section */}
        {selectedColor ? (
          renderSelectedImage()
        ) : (
          <>
            <FlatList
              data={data?.images}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => renderCarouselItem({ item })}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              ref={flatListRef}
              onMomentumScrollEnd={(e) => {
                const index = Math.floor(
                  e.nativeEvent.contentOffset.x / Dimensions.get("window").width
                );
                setCurrentIndex(index);
              }}
            />

            <View style={styles.indicatorContainer}>
              {data?.images?.map((_, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    flatListRef.current?.scrollToIndex({
                      index,
                      animated: true,
                    });
                    setCurrentIndex(index);
                  }}
                  style={[
                    styles.indicatorDot,
                    currentIndex === index && styles.activeDot,
                  ]}
                />
              ))}
            </View>
          </>
        )}

        <View style={styles.content}>
          {/* Title and Wishlist */}
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.text }]}>
              {data?.name}
            </Text>

            <View style={{ flexDirection: "row", gap: 10 }}>
              {parseFloat(data?.discountPercentage) > 0 && (
                <Text
                  style={{
                    backgroundColor: "red",
                    color: "white",
                    paddingHorizontal: 10,
                    borderRadius: 5,
                  }}
                >
                  {data?.discountPercentage}%
                </Text>
              )}

              <TouchableOpacity onPress={toggleFavorite}>
                <AntDesign
                  name={avaiable ? "heart" : "heart"}
                  size={20}
                  color={avaiable ? "red" : "gray"}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/*  Pricing UI */}
          <View style={{ marginVertical: 10 }}>
            <Text style={[styles.sectionHeader, { color: colors.text }]}>
              {t("Product Details")}
            </Text>

            <View
              style={{
                flexDirection: "row",
                gap: 10,
                alignItems: "center",
              }}
            >
              <Text style={[styles.price, { color: colors.text }]}>
                ₹ {data?.finalPricePerBox}
              </Text>
              {parseFloat(data?.discountPercentage) > 0 && (
                <Text
                  style={{
                    textDecorationLine: "line-through",
                    color: "#888",
                    marginTop: 5,
                    fontWeight: "normal",
                  }}
                >
                  ₹ {originalPrice}
                </Text>
              )}
            </View>

            <View
              style={{
                marginTop: 20,
                padding: 15,
                backgroundColor: colors.modal,
                borderRadius: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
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
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <Text style={{ fontSize: 16, color: colors.text }}>
                  {t("MRP Per Box")}
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: colors.text,
                  }}
                >
                  ₹ {data?.mrpPerBox}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <Text style={{ fontSize: 16, color: colors.text }}>
                  {t("Price Per Piece")}
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: colors.text,
                  }}
                >
                  ₹ {data?.pricePerPiece}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontSize: 16, color: colors.text }}>
                  {t("Total Pieces Per Boxs")}
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: colors.text,
                  }}
                >
                  {data?.totalPiecesPerBox}
                </Text>
              </View>
            </View>
          </View>

          {/* Colors */}
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              marginTop: 20,
              color: colors.text,
            }}
          >
            {t("Colors")}
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.colorOptions}
          >
            {Object.entries(data?.colorImageMap || {}).map(
              ([imageName, imageData], idx) => {
                const isSelected = selectedColor === imageData.id;

                return (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => setSelectedColor(imageData.id)}
                    style={[
                      styles.colorCircle,
                      {
                        borderColor: isSelected ? "#2D6AFE" : "#fff",
                        borderWidth: isSelected ? 3 : 2,
                      },
                    ]}
                  >
                    <Image
                      source={{ uri: imageData.url }}
                      style={styles.colorImage}
                    />
                  </TouchableOpacity>
                );
              }
            )}
          </ScrollView>

          <View style={styles.colorOptions}>
            {data?.colors?.map((color, idx) => {
              const normalizedColor = color?.trim().toLowerCase();
              const isSelected = selectedColor === normalizedColor;
              return (
                <TouchableOpacity
                  key={idx}
                  onPress={() => setSelectedColor(normalizedColor)}
                  style={[
                    styles.colorCircle,
                    {
                      backgroundColor: normalizedColor,
                      borderColor: isSelected ? "#2D6AFE" : "black",
                      borderWidth: isSelected ? 3 : 0.5,
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Dimensions */}
          <Text
            style={{ fontSize: 20, fontWeight: "bold", color: colors.text }}
          >
            {t("Dimensions")}
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: colors.modal,
              padding: 10,
              borderRadius: 10,
              marginVertical: 10,
              elevation: 0.8,
              alignItems: "center",
              justifyContent: "space-between",
              flexDirection: "row",
            }}
            onPress={() => setSelectDimensionModal(true)}
          >
            <Text style={{ color: colors.text }}>{selecedDimension}</Text>
            <AntDesign name="down" size={16} color={colors.text} />
          </TouchableOpacity>

          {/* More Details */}
          <Text style={[styles.sectionHeader, { color: colors.text }]}>
            {t("More Details")}
          </Text>
          <Text style={[styles.description, { color: colors.text }]}>
            {data?.about}
          </Text>

          {/* Shipping Address */}
          <TouchableOpacity
            style={[styles.shippingBox, { backgroundColor: colors.modal }]}
            onPress={() => setShownallshippingModal(true)}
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

          <TouchableOpacity onPress={() => setShippingModal(true)}>
            <Text
              style={{
                textAlign: "right",
                color: "#2D6AFE",
                fontSize: 16,
                fontWeight: 600,
                marginBlock: 10,
              }}
            >
              {t("Add New Address")}
            </Text>
          </TouchableOpacity>

          {/* Quantity Box */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 24,
              paddingHorizontal: 16,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.text,
              }}
            >
              {t("Quantity")}
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#f1f1f1",
                borderRadius: 24,
                paddingHorizontal: 12,
                paddingVertical: 6,
                gap: 16,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: 2,
              }}
            >
              <TouchableOpacity
                style={{
                  backgroundColor: "#fff",
                  borderRadius: 20,
                  paddingHorizontal: 10,
                  paddingVertical: 2,
                  borderWidth: 1,
                  borderColor: "#ccc",
                }}
                activeOpacity={0.7}
                onPress={() => updateQuantity(data, -1)}
              >
                <Text style={{ fontSize: 20, color: "#555" }}>−</Text>
              </TouchableOpacity>

              <Text style={{ fontSize: 20, fontWeight: "600", color: "#000" }}>
                {cardData?.quantity || 0}
              </Text>

              <TouchableOpacity
                style={{
                  backgroundColor: "#fff",
                  borderRadius: 20,
                  paddingHorizontal: 10,
                  paddingVertical: 2,
                  borderWidth: 1,
                  borderColor: "#ccc",
                }}
                activeOpacity={0.7}
                onPress={() => updateQuantity(data, +1)}
              >
                <Text style={{ fontSize: 20, color: "#555" }}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 👉 Bottom Buttons */}
      <View style={[styles.bottomBar, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={toggleFavorite}>
          <AntDesign
            name={avaiable ? "heart" : "heart"}
            size={20}
            color={avaiable ? "red" : "gray"}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.cartButton, { backgroundColor: colors.modal }]}
          onPress={addToCart}
        >
          <Text style={[styles.cartButtonText, { color: colors.text }]}>
            {t("Add to cart")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buyButton} onPress={handleBuyNowPress}>
          <Text style={styles.buyButtonText}>{t("Buy Now")}</Text>
        </TouchableOpacity>
      </View>

      {/* 👉 Modals here */}
{modalVisible && (
  <Modal visible={modalVisible} transparent={true} animationType="fade">
    <View style={{ flex: 1, backgroundColor: 'black' }}>
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => setModalVisible(false)}
      >
        <AntDesign name="closecircle" size={30} color="white" />
      </TouchableOpacity>
      
      <ImageViewer
        imageUrls={data?.images.map(img => ({ url: img.url }))}
        index={data?.images.findIndex(img => img.url === selectedImage)}
        onCancel={() => setModalVisible(false)}
        enableSwipeDown={true}
        onSwipeDown={() => setModalVisible(false)}
        renderIndicator={() => null} // Page number hide karne ke liye
        backgroundColor="black"
      />
    </View>
  </Modal>
)}

      {/* buy now modal */}
      {buyNowModal && (
        <BuyNow
          visible={buyNowModal}
          setBuyNowModal={setBuyNowModal}
          product={data}
          userId={userId}
          address={customSelectedAddres}
          shippingAddressesId={shippingAddressesId}
          selecedDimension={selecedDimension}
          quantity={cardData?.quantity || 1}
          mrpPerBox={data?.mrpPerBox}
          pricePerPiece={data?.pricePerPiece}
          totalPiecesPerBox={data?.totalPiecesPerBox}
          totalPricePerBox={data?.pricePerPiece * data?.totalPiecesPerBox}
          selectedColor={selectedColor}
          gstNumber={gstNumber}
        />
      )}

      {/* Select Dimension Modal */}
      {selectDimensionModal && (
        <Custom_Select
          visible={selectDimensionModal}
          setBuyNowModal={setSelectDimensionModal}
          setSelecedDimension={setSelecedDimension}
          selecedDimension={selecedDimension}
          dimensions={data?.dimensions}
          title={"Dimension"}
        />
      )}

      {/* Select Modal Number */}
      {modalNumber && (
        <Custom_Select
          visible={modalNumber}
          setBuyNowModal={setModalNumber}
          setSelecedDimension={setSelecedModalNumbers}
          selecedDimension={selecedModalNumbers}
          dimensions={data?.modelNumbers}
          title={"Modal Number"}
        />
      )}

      {/* Show All Shipping Address */}
      {shownallshippingModal && (
        <ShippingAddressesModal
          onClose={() => setShownallshippingModal(false)}
          visible={shownallshippingModal}
          addresses={addresses}
          onSelectAddress={(selectedAddress) => {
            setSelectedAddress(selectedAddress);
          }}
        />
      )}

      {/* Shipping Address Logic */}
      {shippingModal && (
        <ShippingAddressModal onClose={() => setShippingModal(false)} />
      )}
    </SafeAreaView>
  );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  carouselItem: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").width > 700 ? 400 : 250,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
 carouselImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain", // <--- Ye line image ko fit rakhegi
  },
  indicatorContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ccc",
    marginHorizontal: 4,
  },
  activeDot: {
    width: 12,
    height: 12,
    backgroundColor: "#2D6AFE",
  },
  content: { padding: 16 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 20, fontWeight: "bold" },
  price: { fontSize: 24, fontWeight: "600" },
  originalPrice: {
    fontSize: 20,
    textDecorationLine: "line-through",
    color: "gray",
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  description: {
    color: "#555",
    marginBottom: 12,
    textAlign: "justify",
  },
  colorOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
    // iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  colorCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    elevation: 0.2,
  },
  colorImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  shippingBox: {
    backgroundColor: "rgb(241, 241, 241)",
    padding: 10,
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
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    marginTop: 20,
  },
  cartButton: {
    flex: 1,
    backgroundColor: "#eee",
    marginHorizontal: 8,
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: "center",
  },
  cartButtonText: { fontWeight: "600" },
  buyButton: {
    backgroundColor: "#2D6AFE",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buyButtonText: { color: "#fff", fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    top: 0,
    left: 0,
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
  modalImage: {
    width: "100%",
    height: "80%",
    resizeMode: "contain", 
  },
    colorImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
closeButton: {
  position: "absolute",
  top: Platform.OS === 'ios' ? 60 : 20, 
  right: 20,
  zIndex: 9999,
},
});
