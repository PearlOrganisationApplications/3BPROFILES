import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import CustomHeader from "../../Elements/Header";
import { get_all_product } from "../../Api_fetch/getProduct";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../../constants/Context/index";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { t } from "../../Language/translation/translatelang";
import { useLanguageStore } from "../../constants/Context/useLanguageStore";

const Products = ({ navigation, route }) => {
  const { title, id } = route.params;
  const { language } = useLanguageStore();

  const { darkMode, colors } = useContext(ThemeContext);
  const [products, setProducts] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const textColor = darkMode ? "#fff" : "#000";
  const bgColor = darkMode ? "#1e1e1e" : "#fff";

  const getProducts = async () => {
    try {
      setLoading(true);
      let rs_product;

      if (route?.params?.type === "category") {
        rs_product = await get_all_product(id, language);
        console.log("🔥 rs_product: ", rs_product);
      } else {
        rs_product = await get_all_product(id, language);
      }

      let updatedProducts = [];

      if (rs_product?.products?.length > 0) {
        updatedProducts = rs_product.products.map((item) => {
          const originalMRP = Math.round(
            item.finalPricePerBox / (1 - item.discountPercentage / 100)
          );

          return {
            ...item,
            originalMRP,
            finalPrice: item.finalPricePerBox,
            discount: item.discountPercentage,
          };
        });

        if (title === "topProducts") {
          updatedProducts.sort((a, b) => b.position - a.position);
        }
      }

      setProducts(updatedProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("favorite");
      const favorites = jsonValue != null ? JSON.parse(jsonValue) : [];
      const ids = favorites.map((item) => item._id);
      setFavoriteIds(ids);
    } catch (e) {
      console.error("Failed to load favorites:", e);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getProducts();
      loadFavorites();
    }, [])
  );

  const toggleFavorite = async (item) => {
    try {
      const jsonValue = await AsyncStorage.getItem("favorite");
      let favorites = jsonValue != null ? JSON.parse(jsonValue) : [];

      const exists = favorites.some((fav) => fav._id === item._id);

      if (exists) {
        favorites = favorites?.filter((fav) => fav._id !== item._id);
      } else {
        favorites.push(item);
      }

      await AsyncStorage.setItem("favorite", JSON.stringify(favorites));
      setFavoriteIds(favorites.map((fav) => fav._id));
    } catch (e) {
      console.error("Error toggling favorite:", e);
    }
  };

  const isFavorite = (id) => favoriteIds.includes(id);

  const addToCart = async (product) => {
    try {
      const cartData = await AsyncStorage.getItem("cart");
      let cart = cartData ? JSON.parse(cartData) : [];

      const existingProductIndex = cart.findIndex(
        (item) => item._id === product._id
      );

      if (existingProductIndex >= 0) {
        cart[existingProductIndex].quantity += 1;
      } else {
        cart.push({ ...product, quantity: 1 });
      }

      await AsyncStorage.setItem("cart", JSON.stringify(cart));
      console.log("Product added/updated in cart:", cart);
      Toast.show({
        type: "success",
        text1: t("Add to cart successfully"),
        visibilityTime: 2500,
      });
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: bgColor }]}
      edges={["left", "right", "bottom"]}
    >
      <View style={styles.toastWrapper}>
        <Toast />
      </View>
      <CustomHeader visiable={true} />
      <View
        style={[
          styles.sectionHeader,
          {
            paddingHorizontal: Platform.OS === "ios" ? 12 : 12,
          },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: textColor }]}>
          {t("products")}
        </Text>
      </View>
      <View
        style={{ flex: 1, paddingHorizontal: Platform.OS === "ios" ? 12 : 12 }}
      >
        {loading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : products && products.length > 0 ? (
          <FlatList
            data={products}
            keyExtractor={(item) => item._id}
            numColumns={2}
            columnWrapperStyle={{
              justifyContent: "space-between",
              marginBottom: 16,
            }}
            contentContainerStyle={{ paddingVertical: 10, paddingBottom: 50 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.productCard, { backgroundColor: colors.card }]}
                activeOpacity={0.7}
                onPress={() => {
                  route?.params?.type === "category"
                    ? navigation.navigate("ProductDetailScreen", { data: item })
                    : navigation.navigate("OtherCategoryProducts", { data: item });
                }}
              >
                {/* Image Wrapper added here */}
                <View style={styles.imageWrapper}>
                  <Image
                    style={styles.productImage}
                    source={
                      item?.images?.[0]?.url
                        ? { uri: item.images[0].url }
                        : require("../../../assets/images/Common/no-image.png")
                    }
                    resizeMode="contain" // Changed from cover to contain
                  />
                </View>

                <Text style={[styles.productName, { color: textColor }]}>
                  {item.name?.length > 18
                    ? item.name.slice(0, 18) + "..."
                    : item.name}
                </Text>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <Text
                    style={{
                      color: colors.buttonText,
                      fontWeight: "bold",
                      fontSize: 16,
                    }}
                  >
                    ₹{item.finalPrice}
                  </Text>
                  <Text
                    style={{
                      color: "#999",
                      textDecorationLine: "line-through",
                      fontSize: 14,
                    }}
                  >
                    ₹{item.originalMRP}
                  </Text>
                </View>

                {item.discount > 0 && (
                  <Text
                    style={{
                      backgroundColor: "red",
                      color: "white",
                      paddingHorizontal: 8,
                      borderRadius: 5,
                      position: "absolute",
                      right: 10,
                      top: 10,
                      fontSize: 12,
                    }}
                  >
                    {item.discount}%
                  </Text>
                )}

                <Text
                  style={{
                    fontSize: 12,
                    color: "#888",
                    marginTop: 4,
                  }}
                >
                  ₹{item.pricePerPiece} {""}/{t("piece")}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: "#888",
                    marginTop: 4,
                  }}
                >
                  {item.totalPiecesPerBox} {t("piece/box")}
                </Text>

                <TouchableOpacity
                  style={styles.heartIcon}
                  onPress={() => toggleFavorite(item)}
                >
                  <AntDesign
                    name={isFavorite(item._id) ? "heart" : "heart"}
                    size={20}
                    color={isFavorite(item._id) ? "red" : "gray"}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => addToCart(item)}
                >
                  <Text style={styles.addIcon}>+</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        ) : (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ color: textColor, fontSize: 16 }}>
              {t("No Products Available")}
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default Products;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  toastWrapper: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
  },
  productCard: {
    width: "48%",
    backgroundColor: "#F3F4F6",
    borderRadius: 16,
    padding: 10,
    position: "relative",
    elevation: 2,

    // iOS shadow
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  imageWrapper: {
    width: "100%",
    height: 120, // Aap apni pasand ke hisab se height set kar sakte hain
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 5,
  },
  productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain", // Ye image ko zoom nahi hone dega
    borderRadius: 10,
  },
  productName: {
    marginTop: 8,
    fontSize: 14,
    color: "#333",
  },
  productPrice: {
    fontWeight: "bold",
    fontSize: 16,
    // marginTop: 4,
    color: "#000",
  },
  heartIcon: {
    position: "absolute",
    top: 10,
    left: 10,
  },
  addButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#6C63FF",
    borderTopLeftRadius: 14,
    borderBottomRightRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addIcon: {
    color: "white",
    fontSize: 20,
  },
});
