import React, { useCallback, useContext, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  StyleSheet,
  Dimensions,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchUserProfile } from "../../../../../api/userProfile";
import { MaterialIcons } from "@expo/vector-icons";
import deleteAddress from "../../../../../api/shippingAddress/deleteaddress";
import { Menu, Divider, Provider } from "react-native-paper";
import EditAddressModal from "../../../../../components/EditAddressModal";
import editAddress from "../../../../../api/shippingAddress/editaddress";
import { ThemeContext } from "../../../../../constants/Context";
import { t } from "../../../../../Language/translation/translatelang";

const { height } = Dimensions.get("window");
const isSmallScreen = height < 700;

export default function ShippingAddressModal({ onClose }) {
  const navigation = useNavigation();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [visibleMenuId, setVisibleMenuId] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentAddressToEdit, setCurrentAddressToEdit] = useState(null);
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);

  const openMenu = (id) => setVisibleMenuId(id);
  const closeMenu = () => setVisibleMenuId(null);

  useFocusEffect(
    useCallback(() => {
      loadUserProfile();
    }, [])
  );

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const storedInfo = await AsyncStorage.getItem("userInfo");
      if (!storedInfo) {
        setAddresses([]);
        setLoading(false);
        return;
      }

      const parsedInfo = JSON.parse(storedInfo);
      const id = parsedInfo?._id || parsedInfo?.user?._id;
      if (!id) {
        setAddresses([]);
        setLoading(false);
        return;
      }

      setUserId(id); // Save userId here

      const profile = await fetchUserProfile(id);

      if (profile?.user?.shippingAddresses?.length > 0) {
        const addressData = profile.user.shippingAddresses.map((addr) => ({
          id: addr._id,
          label: addr.addressType || "Shipping Address",
          address: addr.detailedAddress,
          phone: addr.phone,
          name: addr.name,
        }));

        setAddresses(addressData);
      } else {
        setAddresses([]);
      }
    } catch (error) {
      Alert.alert("Error", error?.message || "Failed to load user profile");
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (address) => {
    setCurrentAddressToEdit(address);
    setEditModalVisible(true);
  };

  const handleAddNewAddress = () => {
    navigation.navigate("AddAddressMap");
    onClose();
  };

  const handleSaveEditedAddress = async (newAddress) => {
    if (!userId || !currentAddressToEdit) {
      Alert.alert("Error", "User ID or address not found");
      return;
    }

    try {
      setLoading(true);

      const payload = { detailedAddress: newAddress };
      const updatedData = await editAddress(
        userId,
        currentAddressToEdit.id,
        payload
      );

      // setAddresses((prev) =>
      //   prev.map((addr) =>
      //     addr.id === currentAddressToEdit.id
      //       ? { ...addr, address: updatedData.detailedAddress || newAddress }
      //       : addr
      //   )
      // );
      loadUserProfile();
      Alert.alert("Success", "Address updated successfully");
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update address");
    } finally {
      setLoading(false);
      setEditModalVisible(false);
    }
  };

  const handleDelete = async (addressId) => {
    if (!userId) {
      Alert.alert("Error", "User ID not found.");
      return;
    }
    try {
      const response = await deleteAddress(userId, addressId);
      Alert.alert("Success", "Address deleted successfully");
      setAddresses(updatedAddresses);
      loadUserProfile();
    } catch (error) {
      console.log("Oops!!", "Something went wrong. Please Try Again!");
      loadUserProfile();
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.modal }]}
      activeOpacity={1}
    >
      <View style={styles.cardInfo}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          {t(item.label)}
        </Text>
        <Text style={[styles.cardAddress, { color: colors.text }]}>
          {item.address}
        </Text>
      </View>

      <Menu
        visible={visibleMenuId === item.id}
        onDismiss={closeMenu}
        anchor={
          <TouchableOpacity
            onPress={() => openMenu(item.id)}
            style={styles.menuButton}
          >
            <MaterialIcons name="more-vert" size={24} color="#444" />
          </TouchableOpacity>
        }
      >
        <Menu.Item
          onPress={() => {
            closeMenu();
            handleEdit(item);
          }}
          title="Edit"
          leadingIcon="pencil"
        />
        <Divider />
        <Menu.Item
          onPress={() => {
            closeMenu();
            handleDelete(item.id);
          }}
          title="Delete"
          leadingIcon="delete"
          titleStyle={{ color: "red" }}
        />
      </Menu>
    </TouchableOpacity>
  );

  return (
    <Modal animationType="slide" transparent onRequestClose={onClose}>
      <Provider>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.modalOverlay}>
            <View
              style={[styles.modalContainer, { backgroundColor: colors.card }]}
            >
              <View style={styles.header}>
                <View
                  style={{ flexDirection: "row", gap: 5, alignItems: "center" }}
                >
                  <Feather
                    name="map-pin"
                    size={26}
                    color={colors.text}
                  />
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "600",
                      color: colors.text,
                    }}
                  >
                    {t("Address")}
                  </Text>
                </View>
                {/* <Text style={[styles.headerText, { color: colors.text }]}>
                  Sector 80, Gurugram, Haryana
                </Text> */}
              </View>

              {loading ? (
                <ActivityIndicator
                  size="large"
                  color="#6366f1"
                  style={{ marginTop: 20 }}
                />
              ) : (
                <FlatList
                  data={addresses}
                  keyExtractor={(item) => item.id}
                  renderItem={renderItem}
                  contentContainerStyle={{ paddingBottom: 100 }}
                  ListEmptyComponent={
                    <Text
                      style={{
                        textAlign: "center",
                        marginTop: 20,
                        color: "#999",
                      }}
                    >
                      {t("No addresses found.")}
                      No addresses found.
                    </Text>
                  }
                />
              )}

              <TouchableOpacity
                onPress={handleAddNewAddress}
                style={[styles.addRow, { backgroundColor: colors.modal }]}
              >
                <Text style={[styles.addText, { color: colors.text }]}>
                  {t("Add New Address")}
                </Text>
                <Feather
                  name="plus-circle"
                  size={22}
                  color="#6366f1"
                  style={styles.addIcon}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={onClose}>
                <Text style={styles.saveText}> {t("Save")}</Text>
              </TouchableOpacity>
            </View>
            <EditAddressModal
              visible={editModalVisible}
              address={currentAddressToEdit?.address}
              onClose={() => setEditModalVisible(false)}
              onSave={handleSaveEditedAddress}
            />
          </View>
        </TouchableWithoutFeedback>
      </Provider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.06)",
  },
  modalContainer: {
    height: isSmallScreen ? height * 0.68 : height * 0.65,
    backgroundColor: "#fff",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
  },
  header: {
    flexDirection: "column",
    marginBottom: 18,
  },
  headerText: {
    marginLeft: 6,
    marginTop: 8,
    fontSize: 14,
    fontWeight: "400",
    color: "#333",
  },
  card: {
    backgroundColor: "#f4f4f4",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardInfo: {
    flex: 1,
    paddingRight: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    marginBottom: 4,
  },
  cardAddress: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
  },
  menuButton: {
    padding: 6,
  },

  addRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    marginBottom: isSmallScreen ? 15 : 40,
    padding: 16,
    borderRadius: 20,
    borderWidth: 0.1,
  },
  addText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    flex: 1,
  },
  addIcon: {
    backgroundColor: "#E0E7FF",
    borderRadius: 20,
    padding: 4,
  },
  saveButton: {
    backgroundColor: "#6366f1",
    paddingVertical: 14,
    borderRadius: 30,
  },
  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
