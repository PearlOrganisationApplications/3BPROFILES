import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { t } from "../.././../Language/translation/translatelang";

const dummyProducts = [
  {
    id: "1",
    name: "Sunglasses",
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f",
  },
  {
    id: "2",
    name: "Sunglasses",
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f",
  },
  {
    id: "3",
    name: "Sunglasses",
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f",
  },
  {
    id: "4",
    name: "Sunglasses",
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f",
  },
];

export default function RelatedProducts() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.heading}>{t("Related Products")}</Text>
        <TouchableOpacity
          style={styles.seeAllBtn}
          onPress={() => navigation.navigate("Products", { title: "product" })}
        >
          <Text style={styles.seeAllText}>{t("see all")}</Text>
          <View style={styles.seeAllBtnIcon}>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      <FlatList
        data={dummyProducts}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 10 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.productItem}>
            <Image source={{ uri: item.image }} style={styles.productImage} />
            <Text style={styles.productName}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    marginTop: 30,
    // paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  heading: {
    fontSize: 18,
    fontWeight: "600",
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    gap: 5,
  },
  seeAllBtnIcon: {
    backgroundColor: "#6C63FF",
    borderRadius: 80,
    padding: 8,
  },
  seeAllText: {
    fontSize: 14,
    marginRight: 4,
  },
  productItem: {
    width: 80,
    alignItems: "center",
    marginRight: 16,
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: 50,
    backgroundColor: "#eee",
  },
  productName: {
    marginTop: 6,
    fontSize: 12,
    textAlign: "center",
  },
});
