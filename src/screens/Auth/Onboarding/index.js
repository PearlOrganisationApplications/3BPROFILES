import React, { useState, useRef, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  FlatList,
  Switch,
  Image,
} from "react-native";
import { ThemeContext } from "../../../constants/Context/index";
import LottieView from "lottie-react-native";
import { t } from "../../../Language/translation/translatelang";

const { width, height } = Dimensions.get("window");
const isTablet = width >= 768;

const slides = [
  {
    id: "1",
    title: "Easy to order \n Online like never before.",
    animation: require("../../../../assets/animation/onboarding-1.json"),
  },
  {
    id: "2",
    title: "Track things live, \n made simple for your business.",
    animation: require("../../../../assets/animation/onboarding-2.json"),
  },
  {
    id: "3",
    title: "Easy management, \n smarter choices, better results.",
    animation: require("../../../../assets/animation/onboarding-3.json"),
  },
];

export default function OnboardingScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef();
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);

  const handleNext = () => {
    if (currentIndex < slides?.length - 1) {
      flatListRef.current.scrollToIndex({ index: currentIndex + 1 });
    } else {
      navigation.navigate("loginOnbording");
    }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems?.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* <View style={styles.toggle}>
        <Text style={{ marginRight: 8, color: colors.text }}>
          {darkMode ? "🌙" : "☀️"}
        </Text>
        <Switch
          value={darkMode}
          onValueChange={toggleTheme}
          thumbColor={darkMode ? "#6C63FF" : "#fff"}
          trackColor={{ false: "#ccc", true: "#6C63FF" }}
        />
      </View> */}

      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            {/* <Image
              source={item.image}
              style={styles.image}
              resizeMode="contain"
            /> */}
            <LottieView
              source={item.animation}
              autoPlay
              loop
              style={styles.image}
            />

            <View style={styles.pagination}>
              {slides.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        currentIndex === i ? colors.activeDot : colors.dot,
                    },
                    currentIndex === i && styles.activeDotSize,
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {item.title}
            </Text>
          </View>
        )}
      />

      <TouchableOpacity
        style={[
          styles.nextButton,
          { backgroundColor: colors.buttonBackground },
        ]}
        onPress={handleNext}
        activeOpacity={0.8}
      >
        <Text style={[styles.nextText, { color: "#fff" }]}>
          {currentIndex === slides?.length - 1 ? "Get Started" : "Next"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  toggle: {
    position: "absolute",
    top: isTablet ? 60 : 50,
    right: isTablet ? 30 : 20,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  slide: {
    width,
    height,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: isTablet ? 40 : 20,
  },
  image: {
    width: isTablet ? width * 0.9 : width * 2,
    height: isTablet ? height * 0.3 : height * 0.35,
    marginBottom: isTablet ? 30 : 20,
  },
  pagination: {
    flexDirection: "row",
    gap: 8,
    marginBottom: isTablet ? 30 : 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeDotSize: {
    width: 20,
  },
  title: {
    fontSize: isTablet ? 30 : 18,
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: isTablet ? 40 : 20,
    lineHeight: isTablet ? 32 : 26,
  },
  nextButton: {
    position: "absolute",
    width: isTablet ? "90%" : "90%",
    bottom: isTablet ? 10 : 30,
    alignSelf: "center",
    paddingVertical: isTablet ? 18 : 14,
    paddingHorizontal: isTablet ? 60 : 40,
    borderRadius: isTablet ? 35 : 25,
    marginBottom: isTablet ? 60 : 50,
  },
  nextText: {
    fontWeight: "600",
    textAlign: "center",
    fontSize: isTablet ? 20 : 16,
  },
});
