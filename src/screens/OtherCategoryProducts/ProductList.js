import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Platform,
} from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { ThemeContext } from "../../constants/Context/index";
import CustomHeader from "../../Elements/Header";
import { get_otherCat_product } from "../../api/OtherCategory/get-category-products";
import { t } from "../../Language/translation/translatelang";
import { useLanguageStore } from "../../constants/Context/useLanguageStore";

export default function ProductList({ navigation, route }) {
  const { id } = route.params;
  const { darkMode, colors } = useContext(ThemeContext);
  const [products, setProducts] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const { language } = useLanguageStore();

  const textColor = darkMode ? "#fff" : "#000";
  const bgColor = darkMode ? "#1e1e1e" : "#fff";

  const fetchProducts = async () => {
    const res = await get_otherCat_product(id, language);
    if (res?.products) {
      setProducts(res.products);
    } else {
      setProducts([]);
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

  const toggleFavorite = async (item) => {
    try {
      const firstMaterial = item?.materials?.[0];
      const firstImage = item?.images?.[0]?.url;

      const productToSave = {
        ...item,
        selectedMaterial: firstMaterial
          ? {
              name: firstMaterial.materialName,
              price: firstMaterial.price,
            }
          : null,
        displayImage: firstImage || null,
        type: "other-category",
      };

      const jsonValue = await AsyncStorage.getItem("favorite");
      let favorites = jsonValue ? JSON.parse(jsonValue) : [];
      const exists = favorites.some((fav) => fav._id === item._id);

      if (exists) {
        favorites = favorites.filter((fav) => fav._id !== item._id);
      } else {
        favorites.push(productToSave);
      }

      await AsyncStorage.setItem("favorite", JSON.stringify(favorites));
      setFavoriteIds(favorites.map((fav) => fav._id));
    } catch (e) {
      console.error("Error toggling favorite:", e);
    }
  };

  const addToCart = async (product) => {
    try {
      const cartData = await AsyncStorage.getItem("cart");
      let cart = cartData ? JSON.parse(cartData) : [];

      const firstMaterial = product?.materials?.[0];
      const firstImage = product?.images?.[0]?.url;

      const productToAdd = {
        ...product,
        selectedMaterial: firstMaterial
          ? {
              name: firstMaterial.materialName,
              price: firstMaterial.price,
            }
          : null,
        displayImage: firstImage || null,
        quantity: 1,
        type: "other-category",
      };

      const existingProductIndex = cart.findIndex(
        (item) => item._id === product._id
      );

      if (existingProductIndex >= 0) {
        cart[existingProductIndex].quantity += 1;
      } else {
        cart.push(productToAdd);
      }

      await AsyncStorage.setItem("cart", JSON.stringify(cart));
      Toast.show({
        type: "success",
        text1: "Added to cart successfully",
        visibilityTime: 2500,
      });
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

  const isFavorite = (id) => favoriteIds.includes(id);

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
      loadFavorites();
    }, [])
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <View style={styles.toastWrapper}>
        <Toast />
      </View>
      <CustomHeader visiable={true} />
      <View style={[styles.sectionHeader, { paddingHorizontal: 12 }]}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>
          {t("products")}
        </Text>
      </View>

      {products.length === 0 ? (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: textColor }]}>
            {t("No products available now")}
          </Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          numColumns={2}
          columnWrapperStyle={{
            justifyContent: "space-between",
            marginBottom: 16,
          }}
          contentContainerStyle={{
            paddingVertical: 10,
            paddingBottom: 50,
            paddingHorizontal: 12,
          }}
          renderItem={({ item }) => {
            const firstImage = item?.images?.[0]?.url;
            const firstMaterial = item?.materials?.[0];
            return (
              <TouchableOpacity
                style={[styles.productCard, { backgroundColor: colors.card }]}
                activeOpacity={0.7}
                onPress={() =>
                  navigation.navigate("OtherCategoryProducts", { data: item })
                }
              >
                <Image
                  style={styles.productImage}
                  source={{ uri: firstImage }}
                  resizeMode="cover"
                />

                <Text style={[styles.productName, { color: textColor }]}>
                  {item.productName}
                </Text>

                <Text style={styles.materialName}>
                  {firstMaterial?.materialName || "Material Info N/A"}
                </Text>

                <Text style={styles.productPrice}>
                  ₹{firstMaterial?.price || "0"}
                </Text>

                <Text numberOfLines={2} style={styles.productDetails}>
                  {item.details}
                </Text>

                <TouchableOpacity
                  style={styles.heartIcon}
                  onPress={() => toggleFavorite(item)}
                >
                  <AntDesign
                    name={isFavorite(item._id) ? "heart" : "heart"}
                    size={18}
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
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 8,
  },
  toastWrapper: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    zIndex: 9999,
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
  productCard: {
    width: "48%",
    backgroundColor: "#F3F4F6",
    borderRadius: 16,
    padding: 8,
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
  productImage: {
    width: "100%",
    height: 90,
    borderRadius: 10,
  },
  productName: {
    marginTop: 8,
    fontSize: 14,
    color: "#333",
  },
  materialName: {
    fontSize: 12,
    color: "#666",
    marginVertical: 4,
  },
  productPrice: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#000",
  },
  productDetails: {
    fontSize: 12,
    color: "#888",
    marginTop: 4,
    paddingEnd: 25,
  },
  heartIcon: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#ffffff84",
    padding: 6,
    borderRadius: 100,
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
  noDataContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  noDataText: {
    fontSize: 16,
    color: "#666",
  },
});
