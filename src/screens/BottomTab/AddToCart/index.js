import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import React, { useEffect, useState, useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useFocusEffect } from "@react-navigation/native";
import { ThemeContext } from "../../../constants/Context";
import { t } from "../../../Language/translation/translatelang";

export default function AddToCart({ navigation }) {
  const [wishlist_product, setWishlist_Product] = useState([]);
  const [cardData, setCardData] = useState([]);
  const { darkMode, colors } = useContext(ThemeContext);

  const handleProductAsyncStorageData = async () => {
    try {
      const productJSON = await AsyncStorage.getItem("favorite");
      const wishlist = productJSON != null ? JSON.parse(productJSON) : [];
      const wishlistIds = wishlist.map((item) => item._id);
      setWishlist_Product(wishlistIds);
    } catch (error) {
      console.log(error);
    }
  };

  const handleProductCartData = async () => {
    try {
      const productJSON = await AsyncStorage.getItem("cart");
      const cartData = productJSON != null ? JSON.parse(productJSON) : [];
      setCardData(cartData);
    } catch (error) {
      console.log(error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      handleProductAsyncStorageData();
      handleProductCartData();
    }, [])
  );

  const updateQuantity = async (item, change) => {
    let updatedCart = cardData.map((product) => {
      if (product._id === item._id) {
        return {
          ...product,
          quantity: product.quantity + change,
        };
      }
      return product;
    });

    updatedCart = updatedCart.filter((product) => product.quantity > 0);

    setCardData(updatedCart);
    await AsyncStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const toggleFavorite = async (item) => {
    try {
      const jsonValue = await AsyncStorage.getItem("favorite");
      let favorites = jsonValue != null ? JSON.parse(jsonValue) : [];

      const exists = favorites.some((fav) => fav._id === item._id);

      if (exists) {
        favorites = favorites.filter((fav) => fav._id !== item._id);
      } else {
        favorites.push(item);
      }
      setWishlist_Product(favorites.map((fav) => fav._id));
      await AsyncStorage.setItem("favorite", JSON.stringify(favorites));
    } catch (e) {
      console.error("Error toggling favorite:", e);
    }
  };

  // ✅ Formatter for product fields
  const getProductDetails = (item) => {
    const name = item.name || item.productName || "Unnamed Product";
    const pricePerBox =
      item.finalPricePerBox ||
      item.selectedMaterial?.price ||
      item.materials?.[0]?.price ||
      0;
    const pricePerPiece =
      item.pricePerPiece || item.selectedMaterial?.pricePerPiece || 0;
    const mrp = item.originalMRP || item.materials?.[0]?.mrp || null;
    const discount = item.discount || 0;
    const totalPiecesPerBox =
      item.totalPiecesPerBox || item.materials?.[0]?.totalPiecesPerBox || 0;
    const image = item.displayImage || item.images?.[0]?.url;
    const pieces = item?.pieces || 0;

    return {
      name,
      pricePerBox,
      pricePerPiece,
      mrp,
      discount,
      totalPiecesPerBox,
      image,
      pieces,
    };
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 10,
      backgroundColor: colors.background,
    },
    productCard: {
      flexDirection: "row",
      width: "100%",
      height: 180,
      borderWidth: 0.5,
      borderColor: darkMode ? "#444" : "#ccc",
      borderRadius: 12,
      gap: 10,
      backgroundColor: colors.card,
      padding: 5,
      marginVertical: 12,
      elevation: 4,
    },
    productImage: {
      width: "42%",
      height: "100%",
      resizeMode: "cover",
      borderRadius: 10,
    },
    productName: {
      marginTop: 22,
      fontSize: 14,
      color: colors.text,
    },
    productPrice: {
      fontWeight: "bold",
      fontSize: 16,
      color: colors.text,
    },
    heartIcon: {
      position: "absolute",
      top: 14,
      left: 14,
      backgroundColor: "rgba(255, 255, 255, 0.81)",
      borderRadius: 20,
      padding: 6,
      elevation: 3,
    },
    addButton: {
      position: "absolute",
      bottom: 0,
      right: 0,
      backgroundColor: colors.buttonBackground,
      borderTopLeftRadius: 14,
      borderBottomRightRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 6,
      flexDirection: "row",
      alignItems: "center",
      gap: 20,
    },
    addIcon: {
      color: "#fff",
      fontSize: 22,
    },
    quantityButton: {
      paddingHorizontal: 5,
      justifyContent: "center",
      alignItems: "center",
    },
    buyAllButtonFixed: {
      position: "absolute",
      bottom: 10,
      left: 20,
      right: 20,
      backgroundColor: colors.buttonBackground || "#6C63FF",
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      elevation: 5,
    },

    buyAllButtonText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "bold",
    },
  });

  return (
    <View style={styles.container}>
      {cardData?.length > 0 ? (
        <>
          <FlatList
            data={cardData}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 80 }}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => {
              const {
                name,
                pricePerBox,
                pricePerPiece,
                mrp,
                discount,
                totalPiecesPerBox,
                image,
                pieces,
              } = getProductDetails(item);

              return (
                <TouchableOpacity
                  style={styles.productCard}
                  activeOpacity={0.4}
                  onPress={() => {
                    if (item?.type === "other-category") {
                      navigation.navigate("OtherCategoryProducts", {
                        data: item,
                        refreshCart: handleProductCartData,
                      });
                    } else {
                      navigation.navigate("ProductDetailScreen", {
                        data: item,
                      });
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

                  <View style={{ gap: 3 }}>
                    <Text style={styles.productName}>{name}</Text>

                    {pricePerBox > 0 && (
                      <Text style={styles.productPrice}>
                        ₹ {pricePerBox}{" "}
                        {discount > 0 && mrp && (
                          <Text
                            style={{
                              textDecorationLine: "line-through",
                              color: "gray",
                              fontWeight: "normal",
                            }}
                          >
                            ₹{mrp}
                          </Text>
                        )}
                      </Text>
                    )}

                    {pricePerPiece > 0 && (
                      <Text style={{ color: "gray", marginTop: 2 }}>
                        ₹ {pricePerPiece} / {t("piece")}
                      </Text>
                    )}

                    {totalPiecesPerBox > 0 && (
                      <Text style={{ color: "gray" }}>
                        {totalPiecesPerBox} {t("piece/box")}
                      </Text>
                    )}

                    {pieces > 0 && (
                      <Text style={{ color: "gray" }}>
                        {pieces} {t("piece/package")}
                      </Text>
                    )}
                  </View>

                  {/* <TouchableOpacity
                    style={styles.heartIcon}
                    onPress={() => toggleFavorite(item)}
                  >
                    <AntDesign
                      name={
                        wishlist_product.includes(item._id) ? "heart" : "hearto"
                      }
                      size={18}
                      color="red"
                    />
                  </TouchableOpacity> */}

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

                  <View style={styles.addButton}>
                    <TouchableOpacity
                      onPress={() => updateQuantity(item, -1)}
                      style={styles.quantityButton}
                    >
                      <Text style={styles.addIcon}>-</Text>
                    </TouchableOpacity>

                    <Text style={[styles.addIcon, { fontSize: 16 }]}>
                      {item?.quantity}
                    </Text>

                    <TouchableOpacity
                      onPress={() => updateQuantity(item, 1)}
                      style={styles.quantityButton}
                    >
                      <Text style={styles.addIcon}>+</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            }}
          />

          <TouchableOpacity
            style={styles.buyAllButtonFixed}
            onPress={() => {
              navigation.navigate("BuyAllScreen", { cartItems: cardData });
            }}
          >
            <Text style={styles.buyAllButtonText}>{t("buy_all")}</Text>
          </TouchableOpacity>
        </>
      ) : (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: colors.background,
          }}
        >
          <Text style={{ color: colors.text }}>
            {t("No products available now")}
          </Text>
        </View>
      )}
    </View>
  );
}
