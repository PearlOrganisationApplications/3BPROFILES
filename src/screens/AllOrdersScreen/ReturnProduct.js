import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
  Dimensions,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { launchImageLibrary } from "react-native-image-picker";
import Icon from "react-native-vector-icons/MaterialIcons";
import { SafeAreaView } from "react-native-safe-area-context";
import { returnProduct } from "../../api/placeOrder/return";
import { t } from "../../Language/translation/translatelang";

const { width } = Dimensions.get("window");

const requestGalleryPermission = async () => {
  if (Platform.OS === "android") {
    try {
      if (Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          {
            title: t("Gallery Access Permission"),
            message: t("App needs access to your gallery to select images."),
            buttonNeutral: t("Ask Me Later"),
            buttonNegative: t("Cancel"),
            buttonPositive: t("OK"),
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          {
            title: t("Gallery Access Permission"),
            message: t("App needs access to your gallery to select images."),
            buttonNeutral: t("Ask Me Later"),
            buttonNegative: t("Cancel"),
            buttonPositive: t("OK"),
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
    } catch (err) {
      console.warn(err);
      return false;
    }
  }
  return true;
};

export default function ReturnProduct() {
  const route = useRoute();
  const navigation = useNavigation();
  const { returnDetails } = route.params;

  const [quantityToReturn, setQuantityToReturn] = useState("");
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [serialNumbers, setSerialNumbers] = useState("");
  const [images, setImages] = useState([]);
  const [damagedPieceImages, setDamagedPieceImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const returnReasons = [
    t("Damaged"),
    t("Wrong Item"),
    t("Not as Described"),
    t("Other"),
  ];

  const selectImages = async (type = "general") => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) {
      Alert.alert(
        t("Permission Denied"),
        t("You need to grant gallery access to upload images.")
      );
      return;
    }

    const options = {
      mediaType: "photo",
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8,
      selectionLimit: 0,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log("User cancelled image picker");
      } else if (response.errorCode) {
        console.log("ImagePicker Error: ", response.errorMessage);
        Alert.alert(
          t("Error"),
          t("An error occurred while picking images. Please try again.")
        );
      } else if (response.assets) {
        if (type === "general") {
          setImages([...images, ...response.assets]);
        } else {
          setDamagedPieceImages([...damagedPieceImages, ...response.assets]);
        }
      }
    });
  };

  const removeImage = (index, type = "general") => {
    if (type === "general") {
      const newImages = [...images];
      newImages.splice(index, 1);
      setImages(newImages);
    } else {
      const newImages = [...damagedPieceImages];
      newImages.splice(index, 1);
      setDamagedPieceImages(newImages);
    }
  };

  const handleSubmit = async () => {
    if (!quantityToReturn || !reason || !description) {
      Alert.alert(t("Error"), t("Please fill in all required fields"));
      return;
    }

    if (loading) return;

    const formData = new FormData();
    formData.append("userId", returnDetails.userId);
    formData.append("orderId", returnDetails.orderId);
    formData.append("description", description);
    formData.append(
      "boxSerialNumbers",
      JSON.stringify(serialNumbers.split(","))
    );
    const products = [
      {
        productId: returnDetails.productId || returnDetails._id,
        quantityToReturn: parseInt(quantityToReturn),
        reason: reason,
      },
    ];
    formData.append("products", JSON.stringify(products));
    images.forEach((image, index) => {
      formData.append("boxImages", {
        uri: image.uri,
        type: image.type || "image/jpeg",
        name: image.fileName || `image_${index}.jpg`,
      });
    });
    damagedPieceImages.forEach((image, index) => {
      formData.append("damagedPieceImages", {
        uri: image.uri,
        type: image.type || "image/jpeg",
        name: image.fileName || `image_${index}.jpg`,
      });
    });

    try {
      setLoading(true);
      const response = await returnProduct(formData);
      console.log("Return Product Response: ", response);

      Alert.alert(t("Success"), t("Return request submitted successfully!"), [
        { text: t("OK"), onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error("✨ Error submitting return request:", error);
      Alert.alert(
        t("Oops!!"),
        error?.message || t("Something went wrong. Try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const renderImageGrid = (imageList, type) => (
    <View style={styles.imageGrid}>
      {imageList.map((image, index) => (
        <View key={index} style={styles.imageContainer}>
          <Image source={{ uri: image.uri }} style={styles.selectedImage} />
          <TouchableOpacity
            style={styles.removeImageBtn}
            onPress={() => removeImage(index, type)}
          >
            <Icon name="close" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t("Return Product")}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Info */}
        {returnDetails && (
          <View style={styles.productCard}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{t("Product Name")}</Text>
              <Text style={styles.productDetails}>
                {t("Product Name")}: {returnDetails.productName || "N/A"}
              </Text>
              <Text style={styles.productDetails}>
                {t("Order ID")}: {returnDetails.orderId || "N/A"}
              </Text>
            </View>
          </View>
        )}

        {/* Form */}
        <View style={styles.formContainer}>
          {/* Quantity */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              {t("Quantity to Return")} <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder={t("Enter quantity")}
              value={quantityToReturn}
              onChangeText={setQuantityToReturn}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
          </View>

          {/* Reason */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              {t("Reason for Return")} <Text style={styles.required}>*</Text>
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.reasonScroll}
            >
              {returnReasons.map((reasonItem, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.reasonChip,
                    reason === reasonItem && styles.reasonChipSelected,
                  ]}
                  onPress={() => setReason(reasonItem)}
                >
                  <Text
                    style={[
                      styles.reasonText,
                      reason === reasonItem && styles.reasonTextSelected,
                    ]}
                  >
                    {reasonItem}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              {t("Description")} <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder={t(
                "Please provide detailed description of the issue..."
              )}
              value={description}
              onChangeText={setDescription}
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
              placeholderTextColor="#999"
            />
          </View>

          {/* Serial Numbers */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t("Serial Numbers")}</Text>
            <Text style={styles.subLabel}>
              {t("Separate multiple serial numbers with commas")}
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder={t("Enter serial numbers (comma separated)")}
              value={serialNumbers}
              onChangeText={setSerialNumbers}
              placeholderTextColor="#999"
            />
          </View>

          {/* Product Images */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t("Product Images")}</Text>
            <TouchableOpacity
              style={styles.imageUploadBtn}
              onPress={() => selectImages("general")}
            >
              <Icon name="add-photo-alternate" size={24} color="#6C63FF" />
              <Text style={styles.imageUploadText}>
                {t("Add Product Images")}
              </Text>
            </TouchableOpacity>
            {images.length > 0 && renderImageGrid(images, "general")}
          </View>

          {/* Damaged Images */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t("Damaged Piece Images")}</Text>
            <Text style={styles.subLabel}>
              {t("Upload images showing damage or defects")}
            </Text>
            <TouchableOpacity
              style={styles.imageUploadBtn}
              onPress={() => selectImages("damaged")}
            >
              <Icon name="report-problem" size={24} color="#FF6B6B" />
              <Text style={styles.imageUploadText}>
                {t("Add Damage Images")}
              </Text>
            </TouchableOpacity>
            {damagedPieceImages.length > 0 &&
              renderImageGrid(damagedPieceImages, "damaged")}
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>
              {t("Submit Return Request")}
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    // justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    elevation: 0.4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backBtn: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  placeholder: {
    width: 34,
  },
  scrollView: {
    flex: 1,
  },
  productCard: {
    backgroundColor: "#fff",
    marginHorizontal: 10,
    marginTop: 20,
    borderRadius: 12,
    padding: 16,
    elevation: 0.4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  productDetails: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  formContainer: {
    backgroundColor: "#fff",
    marginHorizontal: 10,
    marginTop: 20,
    borderRadius: 12,
    padding: 20,
    elevation: 0.4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  required: {
    color: "#FF6B6B",
  },
  subLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#FAFBFC",
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  reasonScroll: {
    marginTop: 8,
  },
  reasonChip: {
    backgroundColor: "#F0F0F0",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  reasonChipSelected: {
    backgroundColor: "#6C63FF",
    borderColor: "#6C63FF",
  },
  reasonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  reasonTextSelected: {
    color: "#fff",
  },
  imageUploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#E5E5E5",
    borderStyle: "dashed",
    borderRadius: 8,
    paddingVertical: 20,
    backgroundColor: "#FAFBFC",
  },
  imageUploadText: {
    fontSize: 16,
    color: "#6C63FF",
    marginLeft: 8,
    fontWeight: "500",
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 12,
    gap: 8,
  },
  imageContainer: {
    position: "relative",
    width: (width - 80) / 3,
    height: (width - 80) / 3,
  },
  selectedImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
    backgroundColor: "#F0F0F0",
  },
  removeImageBtn: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: "#FF6B6B",
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtn: {
    backgroundColor: "#6C63FF",
    marginHorizontal: 20,
    marginTop: 30,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  bottomPadding: {
    height: 40,
  },
});
