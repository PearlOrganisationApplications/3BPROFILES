import React, { useContext } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  Pressable,
} from "react-native";
import { t } from "../../Language/translation/translatelang";
import { ThemeContext } from "../../constants/Context";

const languages = [
  { name: "हिन्दी", code: "hi" },
  { name: "English", code: "en" },
  { name: "বাংলা", code: "bn" },
  { name: "ગુજરાતી", code: "gu" },
  { name: "ಕನ್ನಡ", code: "kn" },
  { name: "മലയാളം", code: "ml" },
  { name: "मराठी", code: "mr" },
  { name: "ਪੰਜਾਬੀ", code: "pa" },
  { name: "தமிழ்", code: "ta" },
  { name: "తెలుగు", code: "te" },
  { name: "اردو", code: "ur" },
  { name: "অসমীয়া", code: "as" },
  { name: "ଓଡ଼ିଆ", code: "or" },
];

const LanguageModal = ({ visible, onClose, onSelectLanguage }) => {
  const { colors } = useContext(ThemeContext);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            {t("Language")}
          </Text>
          <FlatList
            data={languages}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.languageItem}
                onPress={() => {
                  onSelectLanguage(item);
                  onClose();
                }}
              >
                <Text style={[styles.languageText, { color: colors.text }]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
};

export default LanguageModal;

const { width } = Dimensions.get("window");
const isTablet = width >= 768;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#0000002b",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  modalBox: {
    width: "100%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: isTablet ? 24 : 16,
    maxHeight: "80%",
  },
  title: {
    fontSize: isTablet ? 24 : 20,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  languageItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  languageText: {
    fontSize: isTablet ? 18 : 16,
    color: "#333",
  },
  closeBtn: {
    marginTop: 20,
    paddingVertical: 12,
    backgroundColor: "#007bff",
    borderRadius: 8,
  },
  closeText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: isTablet ? 18 : 16,
  },
});
