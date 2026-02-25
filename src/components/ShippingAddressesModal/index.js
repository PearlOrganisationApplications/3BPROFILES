import React, { useContext } from "react";
import {
  View,
  Text,
  Modal,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";

const { height } = Dimensions.get("window");

const ShippingAddressesModal = ({
  visible,
  onClose,
  addresses,
  onSelectAddress,
}) => {
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.modal }]}
      onPress={() => {
        onSelectAddress(item);
        onClose();
      }}
    >
      <View style={[styles.cardInfo, { backgroundColor: colors.modal }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          {t(item.label)}
        </Text>
        <Text style={[styles.cardAddress, , { color: colors.text }]}>
          {item.address}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
          <View style={styles.header}>
            <Text style={[styles.headerText, { color: colors.text }]}>
              {t("Shipping Address")}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={26} color={colors.text} />
            </TouchableOpacity>
          </View>

          {addresses.length > 0 ? (
            <FlatList
              data={addresses}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          ) : (
            <Text style={styles.emptyText}>{t("No addresses found")}.</Text>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    maxHeight: height * 0.8,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerText: {
    fontSize: 20,
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#f4f4f4",
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
  },
  cardInfo: {
    flexDirection: "column",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  cardAddress: {
    fontSize: 14,
    color: "#555",
    marginTop: 4,
  },
  emptyText: {
    textAlign: "center",
    color: "#888",
    marginTop: 20,
  },
});

export default ShippingAddressesModal;
