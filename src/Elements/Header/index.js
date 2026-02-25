import React, { useContext, useState, useEffect, useCallback } from "react";
import {
  TouchableOpacity,
  View,
  StyleSheet,
  TextInput,
  Text,
  FlatList,
  ActivityIndicator,
  Platform,
  Image,
  Dimensions,
} from "react-native";
//import Feather from "@expo/vector-icons/Feather";
//import Ionicons from "@expo/vector-icons/Ionicons";
import { Ionicons, Feather, AntDesign } from "@expo/vector-icons";
import { ThemeContext } from "../../constants/Context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import FilterModal from "../../components/Home/FilterModal";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchUserProfile } from "../../api/userProfile";
import { get_all_product } from "../../Api_fetch/getProduct";
import { SafeAreaView } from "react-native-safe-area-context";
import { t } from "../../Language/translation/translatelang";
import { getNotificaiton } from "../../api/Notification";
import { useLanguageStore } from "../../constants/Context/useLanguageStore";

const { width, height } = Dimensions.get("window");
const isTablet = Math.min(width, height) >= 600;

const CustomHeader = ({ visiable, name }) => {
  const { darkMode, colors } = useContext(ThemeContext);
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();
  // const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const { language } = useLanguageStore();

  if (!visiable) return null;

  useFocusEffect(
    useCallback(() => {
      loadUserInfo();
      fetchAllProducts();
      geNotification();
    }, [])
  );
  const loadUserInfo = async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) return;

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;
      if (id) {
        const profile = await fetchUserProfile(id, language);

        // setName(profile.user?.name || "");
        setImage(profile.user?.profileImage || null);
      }
    } catch (error) {
      console.log("Error loading user profile", error);
    }
  };

  const fetchAllProducts = async () => {
    try {
      setIsLoading(true);
      const res = await get_all_product();
      setAllProducts(res.products);
      console.log("🎧 All Products: ", allProducts);
      // console.log("🎧 All Products: ", allProducts);
      // console.log("🎧 All Products: ", allProducts?.colorImageMap[0]?.url);
    } catch (error) {
      console.log("Error fetching products", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearchText(text);

    if (text.trim() === "") {
      setFilteredProducts([]);
      return;
    }

    const lowerText = text.toLowerCase();
    const filtered = allProducts.filter((item) => {
      return (
        item.name.toLowerCase().includes(lowerText) ||
        item.about.toLowerCase().includes(lowerText) ||
        item.dimensions.some((dim) => dim.toLowerCase().includes(lowerText))
      );
    });

    setFilteredProducts(filtered);
  };

  const renderDropdownItem = ({ item }) => (
    <TouchableOpacity
      style={styles.dropdownItem}
      onPress={() => {
        setSearchText("");
        setFilteredProducts([]);
        navigation.navigate("ProductDetailScreen", { data: item });
      }}
    >
      <View style={styles.itemRow}>
        <Image
          source={{ uri: item?.images?.[0]?.url }}
          style={styles.productImage}
          resizeMode="cover"
        />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text
            style={{ fontWeight: "bold", fontSize: 16, color: colors.text }}
          >
            {item.name}
          </Text>
          <Text style={{ color: "#999", marginTop: 4 }} numberOfLines={1}>
            {item.about}
          </Text>
          <Text style={{ color: "#6C63FF", marginTop: 4, fontWeight: "600" }}>
            ₹ {item.finalPricePerBox}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const geNotification = async () => {
    try {
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) return;

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;

      const res = await getNotificaiton(id);
      setNotificationCount(res?.count);
      console.log("Rest Data fro Notification: ", res?.count);
    } catch (error) {
      console.log("Error fetching products", error);
    }
  };

  return (
    <View
      edges={["top"]}
      style={[
        styles.container,
        { paddingHorizontal: Platform.OS === "ios" ? 12 : 12 },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.leftTop}>
          <TouchableOpacity
            style={styles.avatarButton}
            onPress={() =>
              navigation.navigate("bottomTab", { screen: "Settings" })
            }
          >
            <Image
              source={
                image
                  ? { uri: image }
                  : require("../../../assets/images/Common/default_profile.png")
              }
              style={styles.avatar}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => navigation.navigate("Notification")}
        >
          <Feather name="bell" size={28} color="#6C63FF" />
          <View style={styles.notificationDot}>
            <Text
              style={{
                color: "white",
                fontWeight: "bold",
                fontSize: 8,
                textAlign: "center",
              }}
            >
              {notificationCount}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.greetingRow}>
        <Text
          style={[styles.headerText, { color: darkMode ? "white" : "black" }]}
        >
        {
        name ? t("Hello") + ", " + name + " !" :  "3BProfiles"
        }

        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("FeedbackCommunity")}
        >
          <Text style={styles.feedbackText}>{t("feedback")}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchContainer}>
          <Feather
            name="search"
            size={20}
            color="#ddd"
            style={styles.searchIcon}
          />
          <TextInput
            style={[styles.searchInput, { backgroundColor: colors.card }]}
            placeholder={t("search products & machinery products")}
            placeholderTextColor={darkMode ? "#ddd" : "#888"}
            value={searchText}
            onChangeText={handleSearch}
          />

          {searchText.length > 0 && (
            <TouchableOpacity
              style={{ position: "absolute", right: 15, zIndex: 1 }}
              onPress={() => {
                setSearchText("");
                setFilteredProducts([]);
              }}
            >
              <Ionicons name="close-circle" size={25} color="#888" />
            </TouchableOpacity>
          )}

          {isLoading && (
            <ActivityIndicator
              size="small"
              style={{ position: "absolute", right: 15 }}
            />
          )}
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setModalVisible(true)}
        >
          <Feather name="filter" size={20} color="#6C63FF" />
        </TouchableOpacity>
      </View>

      {/* Dropdown Suggestion */}
      {searchText.length > 0 && (
        <View
          style={[styles.dropdownContainer, { backgroundColor: colors.modal }]}
        >
          {filteredProducts.length > 0 ? (
            <FlatList
              data={filteredProducts}
              keyExtractor={(item) => item._id}
              renderItem={renderDropdownItem}
            />
          ) : (
            <Text style={[styles.noResultsText, { color: colors.text }]}>
              No products found.
            </Text>
          )}
        </View>
      )}

      <FilterModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

export default CustomHeader;

const styles = StyleSheet.create({
  container: { paddingBottom: 12 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarButton: {
    borderWidth: 2,
    borderColor: "#6C63FF",
    padding: 0.5,
    borderRadius: 1000,
  },
  avatar: {
    width: isTablet ? 70 : 54,
    height: isTablet ? 70 : 54,
    borderRadius: isTablet ? 1000 : 1000,
    resizeMode: "cover",
    backgroundColor: "#eee",
  },
  notificationButton: {
    backgroundColor: "rgb(231, 231, 231)",
    padding: isTablet ? 15 : 10,
    borderRadius: 50,
    position: "relative",
  },
  notificationDot: {
    width: isTablet ? 14 : 12,
    height: isTablet ? 14 : 12,
    backgroundColor: "red",
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    top: isTablet ? 12 : 8,
    right: isTablet ? 14 : 10,
  },
  greetingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerText: { fontSize: 24, fontWeight: "bold" },
  feedbackText: { color: "#6C63FF", fontWeight: "bold" },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  searchContainer: { flex: 1, position: "relative", justifyContent: "center" },
  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 50,
    paddingLeft: 40,
    paddingRight: 10,
    height: 50,

    // Android shadow
    elevation: 2,

    // iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },

  searchIcon: { position: "absolute", left: 15, zIndex: 1, top: 15 },
  filterButton: { marginTop: -12, marginRight: 4 },
  dropdownContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginTop: 5,
    elevation: 3,
    maxHeight: 500,
  },
  noResultsText: {
    textAlign: "center",
    paddingVertical: 20,
    fontSize: 16,
    color: "#888",
  },

  dropdownItem: {
    paddingVertical: 10,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    // borderBottomColor: "#eee",
    // borderBottomWidth: 1,
  },

  productImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: "#f2f2f2",
  },
  leftTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
});
