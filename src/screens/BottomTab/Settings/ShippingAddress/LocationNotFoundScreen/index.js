import React from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import MapView, { Marker } from "react-native-maps";

const { width } = Dimensions.get("window");

export default function LocationNotFoundScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: 28.3659,
            longitude: 76.9588,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
        >
          <Marker
            coordinate={{ latitude: 28.3659, longitude: 76.9588 }}
            pinColor="red"
          />
        </MapView>
        <View style={styles.overlay} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Sorry! We aren’t there yet.</Text>
        <Text style={styles.description}>
          We’re increasing our operational areas everyday. We will notify you
          when we start operations in your area.
        </Text>

        <Text style={styles.inputLabel}>City and Area*</Text>
        <TextInput
          value="Sector 80, Gurugram"
          editable={false}
          style={styles.input}
        />

        {/* Button */}
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  mapContainer: {
    height: "75%",
    width: "100%",
    position: "relative",
  },
  map: {
    height: "100%",
    width: "100%",
  },
  overlay: {
    position: "absolute",
    bottom: 0,
    height: 120,
    width: "100%",
    backgroundColor: "#fff",
    opacity: 0.9,
  },

  content: {
    paddingHorizontal: 20,
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    color: "#4B5563",
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    marginBottom: 4,
    color: "#6B7280",
    fontWeight: "500",
  },
  input: {
    height: 48,
    borderRadius: 8,
    borderColor: "#E5E7EB",
    borderWidth: 1,
    paddingHorizontal: 12,
    marginBottom: 20,
    backgroundColor: "#F9FAFB",
    color: "#111827",
  },
  button: {
    backgroundColor: "#6366f1",
    paddingVertical: 16,
    borderRadius: 30,
    marginBottom: 30,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
    fontSize: 15,
  },
});
