import React, { useState, useEffect, useContext, useRef, useCallback } from "react";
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
import { MaterialIcons, Feather } from "@expo/vector-icons";
import ManualAddressFormComponent from "../ManualAddressFormScreen";
import { ThemeContext } from "../../../../../constants/Context";
import { t } from "../../../../../Language/translation/translatelang";

const { width, height } = Dimensions.get("window");

export default function AddAddressMapScreen() {
  const navigation = useNavigation();
  const mapRef = useRef(null);
  const { darkMode, colors } = useContext(ThemeContext);

  const [region, setRegion] = useState(null);
  const [fullAddress, setFullAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const fetchAddressFromCoords = async (lat, lng) => {
    try {
      const GOOGLE_API_KEY = "AIzaSyDxald0lmzHnjGTJeGFD_TRfSybYcWz8hY";
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "OK" && data.results.length > 0) {
        setFullAddress(data.results[0].formatted_address);
      } else {
        setFullAddress("Address not found");
      }
    } catch (e) {
      setFullAddress("Failed to get address");
    }
  };

  const getUserLocation = useCallback(async (isInitial = false) => {
    try {
      if (!isInitial) setLoading(true);
      
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setInitialLoading(false);
        setShowForm(true);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const newRegion = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };

      setRegion(newRegion);
      
      if (mapRef.current) {
        mapRef.current.animateToRegion(newRegion, 1000);
      }

      await fetchAddressFromCoords(loc.coords.latitude, loc.coords.longitude);
    } catch (err) {
      if (isInitial) setShowForm(true);
    } finally {
      setInitialLoading(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getUserLocation(true);
  }, [getUserLocation]);

  const onRegionChangeComplete = (newReg) => {
    setRegion(newReg);
    fetchAddressFromCoords(newReg.latitude, newReg.longitude);
  };

  if (initialLoading) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: colors.card }]}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={{ color: colors.text, marginTop: 12 }}>{t("Loading Map")}</Text>
      </View>
    );
  }

  return (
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

      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.mapWrapper}>
          {region && (
            <MapView
              ref={mapRef}
              provider="google"
              style={styles.map}
              initialRegion={region}
              onRegionChangeComplete={onRegionChangeComplete}
              showsUserLocation={true}
              showsMyLocationButton={false}
            />
          )}

          <View style={styles.pinCenter} pointerEvents="none">
            <MaterialIcons name="location-pin" size={42} color="#e11d48" />
          </View>

          <TouchableOpacity
            style={styles.currentLocationBtn}
            onPress={() => getUserLocation(false)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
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
            {fullAddress || t("Fetching address...")}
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

      {showForm && (
        <>
          <TouchableOpacity
            activeOpacity={1}
            style={[
              styles.overlay,
              { backgroundColor: darkMode ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.3)" },
            ]}
            onPress={() => setShowForm(false)}
          />
          <View style={[styles.fullScreenModal, { backgroundColor: colors.card }]}>
            <ManualAddressFormComponent
              onClose={() => setShowForm(false)}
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
    </View>
  );
}

const MAP_HEIGHT = height < 700 ? height * 0.45 : height * 0.5;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "ios" ? 60 : 30,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginLeft: 10,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  mapWrapper: {
    width: width - 40,
    height: MAP_HEIGHT,
    borderRadius: 20,
    overflow: "hidden",
    alignSelf: "center",
    position: "relative",
    backgroundColor: "#e5e7eb",
  },
  map: {
    flex: 1,
  },
  pinCenter: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -21,
    marginTop: -42,
    zIndex: 10,
  },
  currentLocationBtn: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    backgroundColor: "#6366f1",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  currentLocationText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  addressPreview: {
    alignItems: "center",
    marginTop: 25,
    paddingHorizontal: 25,
    minHeight: 80,
  },
  addressLabel: {
    fontSize: 12,
    color: "#6366f1",
    fontWeight: "700",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  addressMain: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 22,
  },
  manualButton: {
    borderWidth: 1.5,
    borderColor: "#6366f1",
    borderRadius: 15,
    paddingVertical: 16,
    marginHorizontal: 20,
    marginTop: 10,
  },
  manualText: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "600",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
  fullScreenModal: {
    position: "absolute",
    top: 80,
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    zIndex: 101,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
});