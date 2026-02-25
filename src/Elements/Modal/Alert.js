import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { t } from "../../Language/translation/translatelang";

const { width } = Dimensions.get("window");

export default function AlertModal({
  visible,
  onCancel,
  onConfirm,
  titleKey,
  messageKey,
}) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          <Text style={styles.modalTitle}>{t(titleKey)}</Text>
          <Text style={styles.modalMessage}>{t(messageKey)}</Text>

          <View style={styles.modalButtons}>
            <TouchableOpacity onPress={onCancel} style={styles.modalCancelBtn}>
              <Text style={styles.modalCancelText}>{t("NO")}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onConfirm}
              style={styles.modalConfirmBtn}
            >
              <Text style={styles.modalConfirmText}>{t("YES")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: width * 0.8,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalCancelBtn: {
    flex: 1,
    marginRight: 10,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
  },
  modalConfirmBtn: {
    flex: 1,
    marginLeft: 10,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#ef4444",
    alignItems: "center",
  },
  modalCancelText: {
    color: "#333",
    fontWeight: "500",
  },
  modalConfirmText: {
    color: "#fff",
    fontWeight: "500",
  },
});
