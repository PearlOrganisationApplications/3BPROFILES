import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import React, { useContext, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { ThemeContext } from "../../../constants/Context";
import { t } from "../../../Language/translation/translatelang";

export default function Wishlist({ navigation }) {
  const [wishlist_product, setWishlist_Product] = useState([]);
  const { darkMode, colors } = useContext(ThemeContext);

  const handleProductAsyncStorageData = async () => {
    try {
      const productJSON = await AsyncStorage.getItem("favorite");
      const wishlist = productJSON != null ? JSON.parse(productJSON) : [];
      setWishlist_Product(wishlist);
    } catch (error) {
      console.log(error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      handleProductAsyncStorageData();
    }, [])
  );

  const removeFavrouits = async (item) => {
    const filteredValue = wishlist_product?.filter(
      (fav) => fav._id !== item._id
    );
    await AsyncStorage.setItem("favorite", JSON.stringify(filteredValue));
    await handleProductAsyncStorageData();
  };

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
      Toast.show({
        type: "success",
        text1: "Add to cart successfully",
        visibilityTime: 2500,
      });
    } catch (error) {
      console.error("Failed to add to cart:", error);
    }
  };

  const getProductDetails = (item) => {
    const name = item.name || item.productName || "Unnamed Product";
    const price =
      item.finalPrice ||
      item.selectedMaterial?.price ||
      item.materials?.[0]?.price ||
      0;
    const mrp = item.originalMRP || item.materials?.[0]?.mrp || null;
    const discount = item.discount || 0;
    const image = item.displayImage || item.images?.[0]?.url;

    return { name, price, mrp, discount, image };
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.toastWrapper}>
        <Toast />
      </View>

      {wishlist_product?.length > 0 ? (
        <FlatList
          data={wishlist_product}
          keyExtractor={(item) => item._id}
          numColumns={2}
          columnWrapperStyle={{
            justifyContent: "space-between",
            marginBottom: 16,
            marginHorizontal: 10,
          }}
          contentContainerStyle={{ paddingBottom: 10, paddingTop: 10 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const { name, price, mrp, discount, image } =
              getProductDetails(item);

            return (
              <TouchableOpacity
                style={[styles.productCard, { backgroundColor: colors.card }]}
                activeOpacity={0.4}
                onPress={() => {
                  if (item.type === "other-category") {
                    navigation.navigate("OtherCategoryProducts", {
                      data: item,
                    });
                  } else {
                    navigation.navigate("ProductDetailScreen", { data: item });
                  }
                }}
              >
                <Image
                  style={styles.productImage}
                  source={
                    image
                      ? { uri: image }
                      : require("../../../../assets/images/Common/no-image.png")
                  }
                  onError={(error) => {
                    console.log("Image failed to load:", error.nativeEvent);
                  }}
                />

                <Text style={[styles.productName, { color: colors.text }]}>
                  {name}
                </Text>

                <View style={{ marginTop: 5 }}>
                  <Text style={[styles.productPrice, { color: colors.text }]}>
                    ₹ {price}
                  </Text>

                  {mrp && (
                    <Text
                      style={[
                        styles.productPrice,
                        {
                          textDecorationLine: "line-through",
                          color: "#888",
                        },
                      ]}
                    >
                      ₹ {mrp}
                    </Text>
                  )}
                </View>

                {discount > 0 && (
                  <Text
                    style={{
                      backgroundColor: "red",
                      color: "white",
                      paddingHorizontal: 10,
                      borderRadius: 5,
                      position: "absolute",
                      right: 10,
                      top: 10,
                    }}
                  >
                    {discount}%
                  </Text>
                )}

                <TouchableOpacity
                  style={styles.heartIcon}
                  onPress={() => removeFavrouits(item)}
                >
                  <AntDesign name={"heart"} size={18} color={"red"} />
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
      ) : (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={{ color: colors.text }}>
            {t("No products available now")}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "white",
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
    backgroundColor: "white",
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
  productImage: {
    width: "100%",
    height: 90,
    resizeMode: "cover",
    marginTop: 20,
    borderRadius: 10,
  },
  productName: {
    marginTop: 8,
    fontSize: 14,
    color: "#333",
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "600",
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
