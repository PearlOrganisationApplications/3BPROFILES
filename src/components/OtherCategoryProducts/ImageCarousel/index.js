import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { useRef, useEffect, useState } from "react";
import AntDesign from "@expo/vector-icons/AntDesign";
import BlurImage from "../../../Elements/BlurImage/BlurImage";
import { Modal } from "react-native";
import { Pressable } from "react-native";

export default function ImageCarousel({ data }) {
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // console.log(" Image craousel data : ", data);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!flatListRef.current || !data?.length) return;

      const nextIndex = (currentIndex + 1) % data.length;

      flatListRef.current.scrollToIndex({
        index: nextIndex,
        animated: true,
      });

      setCurrentIndex(nextIndex);
    }, 3000);

    return () => clearInterval(interval);
  }, [currentIndex, data?.length]);

  const renderCarouselItem = ({ item }) => (
    <TouchableOpacity
      style={styles.carouselItem}
      onPress={() => {
        setSelectedImage(item.url);
        setModalVisible(true);
      }}
    >
      <BlurImage source={{ uri: item.url }} style={styles.carouselImage} />
    </TouchableOpacity>
  );

  return (
    <View>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => renderCarouselItem({ item })}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        ref={flatListRef}
        onMomentumScrollEnd={(e) => {
          const index = Math.floor(
            e.nativeEvent.contentOffset.x / Dimensions.get("window").width
          );
          setCurrentIndex(index);
        }}
      />

      <View style={styles.indicatorContainer}>
        {data?.map((_, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => {
              flatListRef.current?.scrollToIndex({
                index,
                animated: true,
              });
              setCurrentIndex(index);
            }}
            style={[
              styles.indicatorDot,
              currentIndex === index && styles.activeDot,
            ]}
          />
        ))}
      </View>

      {/* 👉 Modals here */}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          onPress={() => setModalVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setModalVisible(false)}
          >
            <AntDesign name="closecircle" size={30} color="white" />
          </TouchableOpacity>
          <Image
            source={{ uri: selectedImage }}
            style={styles.modalImage}
            resizeMode="contain"
          />
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  carouselItem: {
    width: Dimensions.get("window").width,
    height: 250,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  carouselImage: {
    width: Dimensions.get("window").width,
    height: 250,
    // resizeMode: "cover",
  },
  indicatorContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 10,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#6C63FF",
    marginHorizontal: 4,
  },
  activeDot: {
    width: 50,
    height: 8,
    backgroundColor: "#6C63FF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    top: 0,
    left: 0,
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
  modalImage: {
    width: "100%",
    height: "80%",
  },
  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 999,
  },
});
