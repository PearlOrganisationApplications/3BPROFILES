import React, { useState, useEffect, useContext } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TouchableWithoutFeedback,
  Dimensions,
  BackHandler,
  Platform,
} from "react-native";
import LottieView from "lottie-react-native";
import { ThemeContext } from "../../constants/Context";

const { height } = Dimensions.get("window");

const Custom_Select = ({
  visible,
  setBuyNowModal,
  setSelecedDimension,
  selecedDimension,
  dimensions,
  title,
}) => {
  const [showAnimation, setShowAnimation] = useState(false);
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);

  const handleConfirm = () => {
    setShowAnimation(true);
    setBuyNowModal(false);
  };

  useEffect(() => {
    // console.log("📜 dimensions (product dimensions modal): ", dimensions);

    const backAction = () => {
      if (visible) {
        setBuyNowModal(false);
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <TouchableWithoutFeedback onPress={() => setBuyNowModal(false)}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <View style={[styles.container, { backgroundColor: colors.card }]}>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 30 }}
              >
                {Array.isArray(dimensions) && dimensions.length > 0 ? (
                  <>
                    <Text style={[styles.title, { color: colors.text }]}>
                      Select {title}
                    </Text>
                    <TouchableOpacity
                      style={{
                        position: "absolute",
                        top: 2,
                        right: 2,
                        backgroundColor: colors.card,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 20,
                        elevation: 3,
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.2,
                        shadowRadius: 3,
                      }}
                      onPress={() => setBuyNowModal(false)}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "bold",
                          color: colors.text,
                        }}
                      >
                        ×
                      </Text>
                    </TouchableOpacity>

                    {dimensions?.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.detailRow,
                          selecedDimension === item && {
                            backgroundColor: colors.modal,
                            borderRadius: 8,
                            padding: 8,
                          },
                        ]}
                        onPress={() => {
                          setSelecedDimension(item);
                          handleConfirm();
                        }}
                      >
                        <Text style={[styles.label, { color: colors.text }]}>
                          {typeof item === "string"
                            ? item
                            : JSON.stringify(item).replace(/[\[\]"]+/g, "")}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </>
                ) : (
                  <Text style={styles.label}>No dimensions available.</Text>
                )}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default Custom_Select;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.06)",
  },
  container: {
    backgroundColor: "#fff",
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: height * 0.9,
    width: "90%",
  },
  dragIndicator: {
    width: 50,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 10,
    alignSelf: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#222",
    marginTop: 15,
  },
  detailRow: {
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 16,
    color: "#444",
  },
  animationWrapper: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  lottie: {
    width: 200,
    height: 200,
  },
  successText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginTop: 10,
  },
});
