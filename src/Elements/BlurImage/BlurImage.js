import React, { useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import ShimmerPlaceHolder from "react-native-shimmer-placeholder";
import { LinearGradient } from "expo-linear-gradient";

const BlurImage = ({ source, style, resizeMode = "cover" }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);
  const opacity = useState(new Animated.Value(0))[0];

  const handleLoad = () => {
    setIsLoaded(true);
    Animated.timing(opacity, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={[style, { position: "relative", overflow: "hidden" }]}>
      <ShimmerPlaceHolder
        LinearGradient={LinearGradient}
        visible={isLoaded}
        shimmerStyle={{
          width: "100%",
          height: "100%",
          borderRadius: 8,
        }}
        duration={1800}
      />

      <Animated.Image
        source={
          !error
            ? source
            : require("../../../assets/images/Common/no-image.png")
        }
        style={[StyleSheet.absoluteFillObject, style, { opacity }]}
        resizeMode={resizeMode}
        onLoad={handleLoad}
        onError={() => {
          setError(true);
          setIsLoaded(true);
        }}
      />
    </View>
  );
};

export default BlurImage;
