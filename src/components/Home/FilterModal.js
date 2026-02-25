import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
} from "react-native";
import Feather from "react-native-vector-icons/Feather";
import { get_all_product } from "../../Api_fetch/getProduct";
import { get_all_categories } from "../../Api_fetch/getCategories";
import MultiSlider from "@ptomasroos/react-native-multi-slider";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import base_url from "../../base_url";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";

const { width } = Dimensions.get("window");
const isTablet = width >= 768;

export default function FilterModal({ visible, onClose }) {
  const navigation = useNavigation();
  const { colors } = useContext(ThemeContext);

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [priceRange, setPriceRange] = useState([2000, 12999]);
  const [sortOrder, setSortOrder] = useState("low");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (visible) getProduct();
  }, [visible]);

  const toggleCategory = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setPriceRange([2000, 12999]);
    setSortOrder("low");
  };

  const getProduct = async () => {
    try {
      const rs_product = await get_all_product();
      const rs_category = await get_all_categories();
      setProducts(rs_product?.products || []);
      setCategories(rs_category?.categories || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const applyFilters = async () => {
    try {
      const sortByParam = sortOrder === "low" ? "lowToHigh" : "highToLow";
      const categoryIdsParam = selectedCategories.length
        ? `&categoryIds=${selectedCategories.join(",")}`
        : "";

      const apiUrl = `${base_url}/api/products/filter-sort?sortBy=${sortByParam}&minPrice=${priceRange[0]}&maxPrice=${priceRange[1]}${categoryIdsParam}`;
      const response = await axios.get(apiUrl);

      onClose();
      clearFilters();
      navigation.navigate("FilteredProductScreen", {
        filteredProducts: response.data?.products || [],
      });
    } catch (error) {
      console.error("Error applying filters:", error);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View
        style={[
          styles.modalContainer,
          { backgroundColor: colors.backgroundColor },
        ]}
      >
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.heading, { color: colors.text }]}>
                {t("Filter")}
              </Text>
              <Text style={[styles.mainsubheading, { color: colors.text }]}>
                {t("Choose Categories")}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Feather name="x" size={isTablet ? 28 : 24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: isTablet ? 30 : 20 }}
          >
            {categories?.length === 0 ? (
              <Text style={{ color: colors.text }}>
                {t("No categories found")}
              </Text>
            ) : (
              categories?.map((cat) => {
                const isSelected = selectedCategories.includes(cat._id);
                return (
                  <TouchableOpacity
                    key={cat._id}
                    onPress={() => toggleCategory(cat._id)}
                    style={styles.categoryItem}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.circle,
                        {
                          backgroundColor: colors.input,
                          borderColor: isSelected
                            ? colors.buttonBackground
                            : "transparent",
                        },
                      ]}
                    >
                      <Image
                        source={{ uri: cat.images[0]?.url }}
                        style={styles.categoryImage}
                      />
                      {isSelected && (
                        <View
                          style={[
                            styles.checkIconContainer,
                            { backgroundColor: colors.buttonBackground },
                          ]}
                        >
                          <Feather
                            name="check"
                            size={isTablet ? 22 : 20}
                            color="#fff"
                          />
                        </View>
                      )}
                    </View>
                    <Text style={[styles.categoryText, { color: colors.text }]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          <View style={styles.priceHeader}>
            <Text style={[styles.subheading, { color: colors.text }]}>
              {t("Price")}
            </Text>
            <Text style={[styles.priceText, { color: colors.text }]}>
              ₹ {priceRange[0].toLocaleString()} - ₹{" "}
              {priceRange[1].toLocaleString()}
            </Text>
          </View>

          <View style={styles.sliderContainer}>
            <MultiSlider
              values={priceRange}
              min={2000}
              max={12999}
              step={500}
              onValuesChange={setPriceRange}
              selectedStyle={{ backgroundColor: colors.buttonBackground }}
              markerStyle={{ backgroundColor: colors.buttonBackground }}
            />
          </View>

          <View style={styles.sortRow}>
            <TouchableOpacity
              style={[
                styles.sortOption,
                {
                  borderColor:
                    sortOrder === "low" ? colors.buttonBackground : colors.dot,
                },
              ]}
              onPress={() => setSortOrder("low")}
            >
              <Text style={[styles.sortText, { color: colors.text }]}>
                {t("Low to High")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.sortOption,
                {
                  borderColor:
                    sortOrder === "high" ? colors.buttonBackground : colors.dot,
                },
              ]}
              onPress={() => setSortOrder("high")}
            >
              <Text style={[styles.sortText, { color: colors.text }]}>
                {t("High to Low")}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[
                styles.clearBtn,
                { borderColor: colors.buttonBackground },
              ]}
              onPress={clearFilters}
            >
              <Text style={[styles.clearText, { color: colors.text }]}>
                {t("Clear")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.applyBtn,
                { backgroundColor: colors.buttonBackground },
              ]}
              onPress={applyFilters}
            >
              <Text style={styles.applyText}>{t("Apply Filter")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    borderRadius: 20,
    padding: isTablet ? 30 : 20,
    width: isTablet ? "75%" : "100%",
    maxHeight: "90%",
  },
  heading: {
    fontSize: isTablet ? 26 : 22,
    fontWeight: "600",
    marginBottom: 10,
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  mainsubheading: {
    fontSize: isTablet ? 16 : 14,
    fontWeight: "400",
    marginBottom: 20,
  },
  subheading: {
    fontSize: isTablet ? 16 : 14,
    fontWeight: "400",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  categoryItem: {
    alignItems: "center",
    marginRight: isTablet ? 20 : 16,
  },
  circle: {
    width: isTablet ? 80 : 60,
    height: isTablet ? 80 : 60,
    borderRadius: isTablet ? 40 : 30,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
  },
  categoryImage: {
    width: isTablet ? 76 : 56,
    height: isTablet ? 76 : 56,
    borderRadius: isTablet ? 38 : 28,
  },
  checkIconContainer: {
    position: "absolute",
    top: -4,
    right: -4,
    borderRadius: 40,
    padding: 2,
    borderWidth: 2,
    borderColor: "#fff",
  },
  categoryText: {
    fontSize: isTablet ? 14 : 12,
    marginTop: 6,
    width: isTablet ? 80 : 70,
    textAlign: "center",
  },
  priceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sliderContainer: {
    marginVertical: isTablet ? 20 : 10,
  },
  priceText: {
    fontSize: isTablet ? 16 : 14,
    fontWeight: "500",
  },
  sortRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: isTablet ? 20 : 15,
  },
  sortOption: {
    flex: 1,
    padding: isTablet ? 14 : 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    marginHorizontal: 5,
  },
  sortText: {
    fontWeight: "600",
    fontSize: isTablet ? 16 : 14,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  clearBtn: {
    flex: 1,
    padding: isTablet ? 14 : 12,
    borderRadius: 80,
    borderWidth: 1,
    marginRight: 10,
    alignItems: "center",
  },
  applyBtn: {
    flex: 1,
    padding: isTablet ? 14 : 12,
    borderRadius: 80,
    marginLeft: 10,
    alignItems: "center",
  },
  clearText: {
    fontWeight: "500",
    fontSize: isTablet ? 16 : 14,
  },
  applyText: {
    fontWeight: "500",
    color: "#fff",
    fontSize: isTablet ? 16 : 14,
  },
});
