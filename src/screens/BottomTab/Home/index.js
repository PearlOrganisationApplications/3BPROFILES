import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  BackHandler,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Animated,
} from "react-native";
import CustomHeader from "../../../Elements/Header/index";
import AntDesign from "@expo/vector-icons/AntDesign";
import { get_all_product } from "../../../Api_fetch/getProduct";
import { get_all_categories } from "../../../Api_fetch/getCategories";
import { getOtherCateogry } from "../../../api/OtherCategory/get-category";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../../../constants/Context";
import Toast from "react-native-toast-message";
import { Platform } from "react-native";
import { t } from "../../../Language/translation/translatelang";
import { useLanguageStore } from "../../../constants/Context/useLanguageStore";
import { sendFcmTokenToServer } from "../../../api/FCMToken/sendFCMToken";
import { registerForPushNotificationsAsync } from "../../../../notifications.js";
import { fetchUserProfile } from "../../../api/userProfile/index.js";
import { InteractionManager } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MemoizedProductCard = React.memo(
  ({ item, onPress, onToggleFavorite, isFavorite, addToCart, textColor, colors, t, index }) => (
    <TouchableOpacity
      style={[styles.productCard, { backgroundColor: colors.card }]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {/* Container for image to prevent zoom */}
      <View style={styles.imageContainer}>
        <Image
          style={styles.productImage}
          source={
            item?.images?.[1]?.url
              ? { uri: item.images[1].url }
              : item?.images?.[0]?.url
              ? { uri: item.images[0].url }
              : require("..//../../../assets/images/Common/no-image.png")
          }
          resizeMode="contain"
        />
      </View>

      <Text style={[styles.productName, { color: textColor }]}>
        {item.name?.length > 18 ? item.name.slice(0, 18) + "..." : item.name}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
        <Text style={{ color: colors.buttonText, fontWeight: "bold", fontSize: 16 }}>
          ₹{item.finalPrice}
        </Text>
        {parseFloat(item?.discountPercentage) > 0 && (
          <Text style={{ color: "#999", textDecorationLine: "line-through", fontSize: 14 }}>
            ₹{item.originalMRP}
          </Text>
        )}
      </View>
      {item.discount > 0 && (
        <Text style={styles.discountBadge}>
          {item.discount}%
        </Text>
      )}
      <Text style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
        ₹{item.pricePerPiece}/{t("piece")}
      </Text>
      <Text style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
        {item.totalPiecesPerBox} {t("piece/box")}
      </Text>
      <TouchableOpacity style={styles.heartIcon} onPress={() => onToggleFavorite(item)}>
        <AntDesign
          name={isFavorite(item._id) ? "heart" : "hearto"}
          size={20}
          color={isFavorite(item._id) ? "red" : "gray"}
        />
      </TouchableOpacity>
      <TouchableOpacity style={styles.productCardPostioning}>
        <Text style={{ color: "#fff", fontSize: 12, fontWeight: "bold" }}>
          {index + 1}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
        <Text style={styles.addIcon}>+</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  )
);

const MemoizedCategoryCard = React.memo(
  ({ item, index, onPress, textColor, colors }) => (
    <TouchableOpacity
      style={[styles.categoryCard, { backgroundColor: colors.card }]}
      activeOpacity={0.4}
      onPress={onPress}
    >
      <View style={styles.imageGrid}>
        {item.images.slice(0, 4).map((img, idx) => (
          <Image
            key={idx}
            source={
              img?.url
                ? { uri: img?.url }
                : require("..//../../../assets/images/Common/no-image.png")
            }
            style={styles.categoryImage}
          />
        ))}
      </View>
      <View style={styles.categoryFooter}>
        <Text style={[styles.categoryText, { color: textColor }]}>
          {item?.name}
        </Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{item.position}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
);

const MemoizedOtherCategoryCard = React.memo(
  ({ item, index, onPress, textColor, colors }) => (
    <TouchableOpacity
      style={[styles.OthercategoryCard, { backgroundColor: colors.card }]}
      activeOpacity={0.4}
      onPress={onPress}
    >
      <View style={styles.imageGrid}>
        {item.images.slice(0, 4).map((img, idx) => (
          <Image
            key={idx}
            source={
              img?.url
                ? { uri: img?.url }
                : require("..//../../../assets/images/Common/no-image.png")
            }
            style={styles.categoryImage}
          />
        ))}
      </View>
      <View style={styles.categoryFooter}>
        <Text style={[styles.categoryText, { color: textColor }]}>
          {item?.name}
        </Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{index + 1}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
);

const ProductSkeleton = ({ colors }) => {
  const animatedValue = React.useRef(new React.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.productCard,
        { backgroundColor: colors.card, opacity: animatedValue, marginBottom: 15 }
      ]}
    >
      <View style={[styles.productImage, { backgroundColor: '#e1e1e1', marginTop: 10 }]} />
      <View style={{ height: 15, backgroundColor: '#e1e1e1', marginTop: 10, borderRadius: 4, width: '80%' }} />
      <View style={{ height: 15, backgroundColor: '#e1e1e1', marginTop: 8, borderRadius: 4, width: '40%' }} />
      <View style={{ height: 30, backgroundColor: '#e1e1e1', marginTop: 10, borderRadius: 4, width: '100%' }} />
    </Animated.View>
  );
};

const Home = ({ navigation }) => {
  const { darkMode, colors } = useContext(ThemeContext);
  const [products, setProducts] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [otherCateogry, setOtherCategory] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [name, setName] = useState("");
  const { language } = useLanguageStore();

  // Pagination states
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const textColor = darkMode ? "#fff" : "#000";

  const processProductData = useCallback((productsArray) => {
    if (!Array.isArray(productsArray)) return [];

    return productsArray.map((item) => {
      const finalPricePerBox = item.finalPricePerBox;
      const discountPercentage = item.discountPercentage;
      const originalMRP = Math.round(
        finalPricePerBox / (1 - discountPercentage / 100)
      );
      return {
        ...item,
        originalMRP,
        finalPrice: finalPricePerBox,
        discount: discountPercentage,
      };
    });
  }, []);

  const getProduct = useCallback(async (pageNum = 1, shouldRefresh = false) => {
    if (pageNum > 1) {
      setLoadingMore(true);
    }

    try {
      // Sirf pehli baar (page 1) categories mangwayenge taaki baar baar load na ho
      if (pageNum === 1) {
        const [rs_category, rs_other_category] = await Promise.all([
          get_all_categories(language),
          getOtherCateogry(language),
        ]);
        setCategories(rs_category?.categories || []);
        setOtherCategory(rs_other_category?.otherCategories || []);
      }

      // Backend me pagination pass kar rahe hain (Api get_all_product me page or limit pass karna zaroori hai)
      const rs_product = await get_all_product(null, language, pageNum, 10);

      InteractionManager.runAfterInteractions(() => {
        const updatedProducts = processProductData(rs_product?.products || []);

        if (shouldRefresh || pageNum === 1) {
          setProducts(updatedProducts);
          const sortedProducts = [...updatedProducts].sort(
            (a, b) => b.position - a.position
          );
          setTopProducts(sortedProducts.slice(0, 5));
        } else {
          setProducts((prev) => [...prev, ...updatedProducts]);
        }

        // Agar data 10 (limit) se kam aaye toh hasMore ko false kardenge
        if (updatedProducts.length === 0 || updatedProducts.length < 10) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }
      });
    } catch (error) {
      console.error("Error fetching products and categories:", error);
    } finally {
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, [language, processProductData]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      getProduct(nextPage);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(1);
    getProduct(1, true);
  }, [getProduct]);

  const loadUserInfo = useCallback(async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) return;

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;
      if (id) {
        InteractionManager.runAfterInteractions(async () => {
          const profile = await fetchUserProfile(id, language);
          setName(profile.user?.name || "");
        });
      }
    } catch (error) {
      console.log("Error loading user profile", error);
    }
  }, [language]);

  const loadFavorites = useCallback(async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("favorite");
      const favorites = jsonValue != null ? JSON.parse(jsonValue) : [];
      const ids = favorites.map((item) => item._id);
      setFavoriteIds(ids);
    } catch (e) {
      console.error("Failed to load favorites:", e);
    }
  }, []);

  const toggleFavorite = useCallback(async (item) => {
    try {
      const jsonValue = await AsyncStorage.getItem("favorite");
      let favorites = jsonValue != null ? JSON.parse(jsonValue) : [];

      const exists = favorites.some((fav) => fav._id === item._id);

      if (exists) {
        favorites = favorites.filter((fav) => fav._id !== item._id);
      } else {
        favorites.push(item);
      }

      await AsyncStorage.setItem("favorite", JSON.stringify(favorites));
      setFavoriteIds(favorites.map((fav) => fav._id));
    } catch (e) {
      console.error("Error toggling favorite:", e);
    }
  }, []);

  const isFavorite = useCallback(
    (id) => favoriteIds.includes(id),
    [favoriteIds]
  );

  useFocusEffect(
    useCallback(() => {
      setPage(1);
      getProduct(1, true);
      loadFavorites();
      loadUserInfo();
    }, [language, getProduct, loadFavorites, loadUserInfo])
  );

  useEffect(() => {
    const setupPushNotifications = async () => {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) return;
      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;

      const token = await registerForPushNotificationsAsync();

      if (token && id) {
        try {
          await sendFcmTokenToServer(id, token);
        } catch (error) {
          console.error(
            "Failed to send FCM token to server:",
            error.message || error
          );
        }
      }
    };

    InteractionManager.runAfterInteractions(() => {
      setupPushNotifications();
    });
  }, []);

  const addToCart = useCallback(
    async (product) => {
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
          text1: t("Add to cart successfully"),
          visibilityTime: 2500,
        });
      } catch (error) {
        console.error("Failed to add to cart:", error);
      }
    },
    [t]
  );

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        Alert.alert(t("Exit App"), t("Are you sure you want to exit"), [
          { text: t("NO"), style: "cancel" },
          {
            text: t("YES"),
            style: "destructive",
            onPress: () => {
              if (Platform.OS === "android") {
                BackHandler.exitApp();
              }
            },
          },
        ]);
        return true; 
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => subscription.remove();
    }, [])
  );

  const renderProductItem = useCallback(
    ({ item, index }) => (
      <MemoizedProductCard
        item={item}
        onPress={() =>
          navigation.navigate("ProductDetailScreen", { data: item })
        }
        onToggleFavorite={toggleFavorite}
        isFavorite={isFavorite}
        addToCart={addToCart}
        textColor={textColor}
        colors={colors}
        t={t}
        index={index}
      />
    ),
    [navigation, toggleFavorite, isFavorite, addToCart, textColor, colors, t]
  );

  const renderCategoryItem = useCallback(
    ({ item, index }) => (
      <MemoizedCategoryCard
        item={item}
        index={index}
        onPress={() =>
          navigation.navigate("Products", {
            title: "category",
            id: item?._id,
            type: "category",
          })
        }
        textColor={textColor}
        colors={colors}
      />
    ),
    [navigation, textColor, colors]
  );

  const renderOtherCategoryItem = useCallback(
    ({ item, index }) => (
      <MemoizedOtherCategoryCard
        item={item}
        index={index}
        onPress={() =>
          navigation.navigate("ProductList", {
            id: item?._id,
          })
        }
        textColor={textColor}
        colors={colors}
      />
    ),
    [navigation, textColor, colors]
  );

  // Top Products aur "Our Products" heading list ke upar ayegi
  const renderListHeader = () => (
    <View>
      <Text style={[styles.sectionTitle, { color: textColor }]}>
        {t("top products")}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.horizontalSection]}
        bounces={false}
        scrollEventThrottle={16}
        removeClippedSubviews={true}
      >
        {topProducts?.map((item, i) => (
          <TouchableOpacity
            key={item._id || i}
            style={styles.circleWrapper}
            activeOpacity={0.6}
            onPress={() =>
              navigation.navigate("Products", {
                type: "category",
                title: "topProducts",
              })
            }
          >
            <Image
              source={
                item?.images?.[1]?.url
                  ? { uri: item.images[1].url } 
                  : item?.images?.[0]?.url
                    ? { uri: item.images[0].url } 
                    : require("..//../../../assets/images/Common/no-image.png")
              }
              style={styles.circle}
            />
            <Text
              style={{ color: textColor, fontWeight: "600", fontSize: 14 }}
            >
              {item.name.length > 12
                ? item.name.substring(0, 12) + "..."
                : item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Products Heading */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>
          {t("our products")}
        </Text>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Products", {
              title: "product",
              type: "category",
            })
          }
        >
          <Text style={styles.seeAll}>{t("see all")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Categories aur Other Categories products ki list ke niche aayenge
  const renderListFooter = () => (
    <View style={{ paddingBottom: 50 }}>
      {loadingMore && (
        <ActivityIndicator size="small" color="#6C63FF" style={{ marginVertical: 20 }} />
      )}

      {/* 🔴 Category Starts From here*/}
      {/* <View style={styles.sectionHeader}>
        {categories.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              {t("categories")}
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("All_categories")}
            >
              <Text style={styles.seeAll}>{t("see all")}</Text>
            </TouchableOpacity>
          </>
        )}
      </View> */}
      <FlatList
        data={categories}
        keyExtractor={(item) => item._id}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.flatListColumnWrapper}
        renderItem={renderCategoryItem}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={7}
        removeClippedSubviews={true}
      />

      {/* 🔴 Other Category Starts From here*/}
      {/* <View style={styles.OtherCatsectionHeader}>
        {otherCateogry.length > 0 && (
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            {t("other categories")}
          </Text>
        )}
      </View> */}
      <FlatList
        data={otherCateogry}
        keyExtractor={(item) => item._id}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.flatListColumnWrapper}
        renderItem={renderOtherCategoryItem}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={7}
        removeClippedSubviews={true}
      />
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <View style={styles.toastWrapper}>
        <Toast />
      </View>
      <CustomHeader visiable={true} name={name} />

      {/* Main FlatList for overall screen scroll to support Pagination */}
      <FlatList
        data={products}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.flatListColumnWrapper}
        contentContainerStyle={{
          paddingHorizontal: Platform.OS === "ios" ? 12 : 12,
        }}
        showsVerticalScrollIndicator={false}
        renderItem={renderProductItem}
        ListHeaderComponent={renderListHeader}
        ListFooterComponent={renderListFooter}
        
        // Pagination logic
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#6C63FF"]} />
        }
        
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={10}
        removeClippedSubviews={true}
        updateCellsBatchingPeriod={50}
        ListEmptyComponent={
          !loadingMore && products.length === 0 ? (
            <View style={styles.emptyListComponent}>
              <Text style={{ color: colors.text }}>
                {t("No products available now")}
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 6,
  },
  horizontalSection: {
    flexDirection: "row",
    gap: 15,
    marginBottom: 20,
    marginTop: 20,
  },
  circleWrapper: {
    alignItems: "center",
    gap: 20,
  },
  circle: {
    width: Dimensions.get("window").width > 700 ? 85 : 60,
    height: Dimensions.get("window").width > 700 ? 85 : 60,
    backgroundColor: "#fff",
    borderRadius: 1000,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    resizeMode: "contain",
    padding: 5,   
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 10,
  },
  OtherCatsectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  seeAll: {
    color: "#6C63FF",
    fontWeight: "500",
  },
  productCard: {
    width: "48%",
    backgroundColor: "#dbdcdf",
    borderRadius: 16,
    padding: 10,
    position: "relative",
    elevation: 2,
    marginBottom: 16,
  },
    imageContainer: {
    width: "100%",
    aspectRatio: 1, // Ye image ko fit rakhega
    marginTop: 10,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
productImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain", // Ye image ko zoom nahi hone dega
  },
    discountBadge: {
    backgroundColor: "red",
    color: "white",
    paddingHorizontal: 8,
    borderRadius: 5,
    position: "absolute",
    right: 10,
    top: 10,
    fontSize: 12,
  },
  productName: {
    marginTop: 8,
    fontSize: 14,
    color: "#333",
  },
  productPrice: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#000",
  },
  heartIcon: {
    position: "absolute",
    top: 10,
    left: 10,
  },
  productCardPostioning: {
    position: "absolute",
    bottom: 45,
    right: 2,
    backgroundColor: "#6C63FF",
    borderRadius: 90,
    paddingHorizontal: 8,
    paddingVertical: 3,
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
  categoryCard: {
    width: "48%",
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 0.6,
    borderColor: "#e8e8e8",
    padding: 2,
  },
  OthercategoryCard: {
    width: "48%",
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    overflow: "hidden",
    elevation: 0.5,
    borderWidth: 0.6,
    borderColor: "#e8e8e8",
    padding: 2,
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 2,
    height: Dimensions.get("window").width > 700 ? 240 : 140,
  },
  categoryImage: {
    width: "48%",
    height: "48%",
    resizeMode: "stretch",
    margin: "1%",
    borderRadius: 8,
    backgroundColor: "#e6e6e6",
  },
  categoryFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    width: "85%",
  },
  countBadge: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 100,
  },
  countText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  toastWrapper: {
    position: "absolute",
    top: 20,
    right: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
  },
  flatListColumnWrapper: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  flatListContentContainer: {
    paddingVertical: 10,
  },
  emptyListComponent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
  },
});

export default Home;