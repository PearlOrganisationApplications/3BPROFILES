import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Image,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import CustomHeader from "../../Elements/Header/index";
import AntDesign from "@expo/vector-icons/AntDesign";
import { get_all_product } from "../../Api_fetch/getProduct";
import { get_all_categories } from "../../Api_fetch/getCategories";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemeContext } from "../../constants/Context";
import Toast from "react-native-toast-message";
import { useLanguageStore } from "../../constants/Context/useLanguageStore";
import { t } from "../../Language/translation/translatelang";

const All_categories = ({ navigation }) => {
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);

  const [categories, setCategories] = useState([]);

  const textColor = darkMode ? "#fff" : "#000";
  const bgColor = darkMode ? "#1e1e1e" : "#fff";
  const { language } = useLanguageStore();

  const getProduct = async () => {
    const rs_category = await get_all_categories(language);
    setCategories(rs_category?.categories || []);
    console.log(rs_category);
  };

  useFocusEffect(
    useCallback(() => {
      getProduct();
    }, [])
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <View style={styles.toastWrapper}>
        <Toast />
      </View>
      <CustomHeader visiable={true} />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 50, marginTop: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Products */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            {t("categories")}
          </Text>
        </View>
        <FlatList
          data={categories}
          keyExtractor={(item) => item._id}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={{
            justifyContent: "space-between",
            marginBottom: 16,
          }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.categoryCard}
              activeOpacity={0.4}
              onPress={() =>
                navigation.navigate("Products", {
                  title: "category",
                  id: item?._id,
                  type: "category",
                })
              }
            >
              <View style={styles.imageGrid}>
                {item.images.slice(0, 4).map((img, idx) => (
                  <Image
                    key={idx}
                    source={{ uri: img?.url }}
                    style={styles.categoryImage}
                  />
                ))}
                {/* <Image
                  source={{
                    uri: `data:image/jpeg;base64,${item?.image?.data}`
                  }}
                  style={styles.categoryImage}
                /> */}
              </View>
              <View style={styles.categoryFooter}>
                <Text style={[styles.categoryText, { color: textColor }]}>
                  {item?.name}
                </Text>

                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{item?.totalProducts}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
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
    width: 60,
    height: 60,
    backgroundColor: "#E4E4E4",
    borderRadius: 30,
    // borderWidth: 0.5,
    // borderColor: "gray",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    resizeMode: "cover",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    // marginTop: 10,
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
    backgroundColor: "#F3F4F6",
    borderRadius: 16,
    padding: 10,
    position: "relative",
    elevation: 2,
  },
  productImage: {
    width: "100%",
    height: 90,
    resizeMode: "contain",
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
    borderRadius: 16,
    overflow: "hidden",
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 2,
    height: 140,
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
    fontSize: 14,
    fontWeight: "600",
  },
  countBadge: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  toastWrapper: {
    position: "absolute",
    top: 50,
    right: 100,
    zIndex: 9999,
    elevation: 9999,
  },
});

export default All_categories;
