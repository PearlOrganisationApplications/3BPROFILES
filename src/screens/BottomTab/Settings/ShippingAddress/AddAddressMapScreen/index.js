import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  Platform,
  ScrollView,
} from "react-native";
import MapView from "react-native-maps";
import * as Location from "expo-location";
import { useNavigation } from "@react-navigation/native";
import { Ionicons, MaterialIcons, Feather } from "@expo/vector-icons";
import ManualAddressFormComponent from "../ManualAddressFormScreen";
import { ThemeContext } from "../../../../../constants/Context";
import { useRef } from "react";
import { t } from "../../../../../Language/translation/translatelang";

const { width, height } = Dimensions.get("window");
const isSmallScreen = height < 700;

export default function AddAddressMapScreen() {
  const navigation = useNavigation();
  const [region, setRegion] = useState(null);
  const [fullAddress, setFullAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAddressLoading, setIsAddressLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);
  const mapRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          console.warn("📍 Location permission denied by user");
          // Directly show manual form
          setShowForm(true);
          return;
        }

        const servicesEnabled = await Location.hasServicesEnabledAsync();
        if (!servicesEnabled) {
          console.warn("📍 Location services are OFF");
          setShowForm(true);
          return;
        }

        const loc = await Location.getCurrentPositionAsync({});
        const coords = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.001,
          longitudeDelta: 0.001,
        };
        setRegion(coords);
        fetchAddressFromCoords(loc.coords);

        mapRef.current?.animateToRegion(coords, 1000);
      } catch (err) {
        console.log("❌ Error getting location:", err);
        setShowForm(true);
      }
    })();
  }, []);

  const fetchAddressFromCoords = async (coords) => {
    try {
      setIsAddressLoading(true);

      const GOOGLE_API_KEY = "AIzaSyDxald0lmzHnjGTJeGFD_TRfSybYcWz8hY";
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${coords.latitude},${coords.longitude}&key=${GOOGLE_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "OK" && data.results.length > 0) {
        const address = data.results[0].formatted_address;
        setFullAddress(address);
      } else {
        console.warn("No address found");
        setFullAddress("Address not found");
      }
    } catch (e) {
      console.error("Reverse geocode failed:", e);
      setFullAddress("Failed to get address");
    } finally {
      setIsAddressLoading(false);
    }
  };

  const onRegionChangeComplete = (reg) => {
    setRegion(reg);
    fetchAddressFromCoords({
      latitude: reg.latitude,
      longitude: reg.longitude,
    });
  };

  const fetchCurrentAddress = async () => {
    try {
      setLoading(true);
      const loc = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      setRegion(coords);
      await fetchAddressFromCoords(loc.coords);
    } catch (e) {
      console.error("Error fetching current location:", e);
    } finally {
      setLoading(false);
    }
  };

  if (!region && !showForm) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: colors.card }]}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={{ color: colors.text }}>{t("Loading Map")}</Text>
      </View>
    );
  }

  return (
    <>
      <View style={[styles.container, { backgroundColor: colors.card }]}>
        <View style={styles.header}>
          <Feather
            name="chevron-left"
            size={24}
            color={colors.text}
            onPress={() => navigation.goBack()}
          />
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {t("Add New Address")}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.mapWrapper}>
            <MapView
              ref={mapRef}
              provider="google"
              style={styles.map}
              region={region}
              onRegionChangeComplete={onRegionChangeComplete}
            />

            <View style={styles.pinCenter}>
              <MaterialIcons name="location-pin" size={40} color="#e11d48" />
            </View>

            <TouchableOpacity
              style={styles.currentLocationBtn}
              onPress={fetchCurrentAddress}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.currentLocationText}>
                  {t("Use Current Location")}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.addressPreview}>
            <Text style={styles.addressLabel}>{t("DELIVERING TO")}</Text>
            <Text style={[styles.addressMain, { color: colors.text }]}>
              {fullAddress || "Move map or use location to get address"}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.manualButton}
            onPress={() => setShowForm(true)}
          >
            <Text style={[styles.manualText, { color: colors.text }]}>
              {t("Add more address")}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {showForm && (
        <>
          <TouchableOpacity
            activeOpacity={1}
            style={[
              styles.overlay,
              {
                backgroundColor: darkMode
                  ? "rgba(80, 80, 80, 0.48)"
                  : "rgba(255, 255, 255, 0.69)",
              },
            ]}
            onPress={() => setShowForm(false)}
          />
          <View style={styles.fullScreenModal}>
            <ManualAddressFormComponent
              onClose={() => navigation.goBack()}
              detailedAddress={fullAddress}
              location={
                region
                  ? { latitude: region.latitude, longitude: region.longitude }
                  : null
              }
            />
          </View>
        </>
      )}
    </>
  );
}

// Responsive map height based on screen height
const MAP_HEIGHT = height < 700 ? height * 0.45 : height * 0.5;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: Platform.OS === "ios" ? 70 : 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginLeft: 8,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  mapWrapper: {
    width: width - 40,
    height: MAP_HEIGHT,
    borderRadius: 16,
    overflow: "hidden",
    alignSelf: "center",
    marginBottom: 20,
    position: "relative",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  pinCenter: {
    position: "absolute",
    top: "48%",
    left: "48%",
    zIndex: 10,
    transform: [{ translateX: -20 }, { translateY: -40 }],
  },
  currentLocationBtn: {
    position: "absolute",
    bottom: 15,
    alignSelf: "center",
    backgroundColor: "#6366f1",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
  },
  currentLocationText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  addressPreview: {
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
    minHeight: 60,
  },
  addressLabel: {
    fontSize: 12,
    color: "#6366f1",
    fontWeight: "600",
    marginBottom: 4,
  },
  addressMain: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    textAlign: "center",
  },
  manualButton: {
    borderWidth: 1.5,
    borderColor: "#6366f1",
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginHorizontal: 20,
  },
  manualText: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "500",
    color: "#000",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.69)",
    zIndex: 1,
  },
  fullScreenModal: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 20,
    zIndex: 2,
    overflow: "hidden",
  },
});
