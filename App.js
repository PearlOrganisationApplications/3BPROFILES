import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useRef, useState } from "react";
import * as Notifications from "expo-notifications";
import { registerForPushNotificationsAsync } from "./notifications";

import SplashScreen from "./src/screens/SplashScreen";
import LanguageSelectionScreen from "./src/screens/Auth/Onboarding/LanguageSelection";
import Onboarding from "./src/screens/Auth/Onboarding";
import UserLogin from "./src/screens/Auth/Login/UserLogin";
import UserRegister from "./src/screens/Auth/Register/UserRegister";
import OtpScreen from "./src/screens/Auth/OTP/OtpScreen";
import Toast from "react-native-toast-message";
import SuccessfulScreen from "./src/screens/Auth/Register/SuccessfulScreen";
import { StatusBar, Platform, ActivityIndicator, View } from "react-native";
import Products from "./src/screens/Products";
import ProductDetailScreen from "./src/screens/Products/Product_Details";
import TabNavigator from "./src/Navigation/TabNavigator";
import { ThemeProvider } from "./src/constants/Context";
import UpdateProfileScreen from "./src/screens/BottomTab/Settings/UpdateProfileScreen/UpdateProfileScreen";
import ShippingAddressListScreen from "./src/screens/BottomTab/Settings/ShippingAddress/ShippingAddressListScreen/index";
import AddAddressMapScreen from "./src/screens/BottomTab/Settings/ShippingAddress/AddAddressMapScreen/index";
import ManualAddressFormScreen from "./src/screens/BottomTab/Settings/ShippingAddress/ManualAddressFormScreen/index";
import LocationNotFoundScreen from "./src/screens/BottomTab/Settings/ShippingAddress/LocationNotFoundScreen/index";
import NotificationScreen from "./src/screens/Notification";
import WriteFeedback from "./src/screens/Feedback/WriteFeedback";
import FeedbackCommunity from "./src/screens/Feedback/FeedbackCommunity";
import ChatBotScreen from "./src/screens/ChatBot";
import PersonalFeedback from "./src/screens/Feedback/PersonalFeedback";
import AllOrders from "./src/screens/AllOrdersScreen/AllOrders";
import ProductTrackerScreen from "./src/screens/AllOrdersScreen/ProductTrackerScreen";
import All_categories from "./src/screens/All_categories";
import LoginOnboarding from "./src/screens/Auth/Login/LoginOnbording";
import SettingsScreen from "./src/screens/BottomTab/Settings/index";
import GetUserNumber from "./src/screens/Auth/Register/GetUserNumber";
import TermsAndConditions from "./src/screens/BottomTab/Settings/TermsAndConditions";
import FilteredProductScreen from "./src/screens/Products/FilteredProductScreen/index";
import BuyAllScreen from "./src/screens/BottomTab/AddToCart/BuyAllScreen";
import OtherCategoryProducts from "./src/screens/OtherCategoryProducts";
import ProductList from "./src/screens/OtherCategoryProducts/ProductList";
import "./src/Language/i18n/i18n";
import { useTranslation } from "react-i18next";
import ReturnProduct from "./src/screens/AllOrdersScreen/ReturnProduct";
import AllReturnProducts from "./src/screens/AllOrdersScreen/AllReturnProducts";
import VerifyLoginOTP from "./src/screens/Auth/Login/VerifyLoginOTP";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather, AntDesign } from "@expo/vector-icons";
import * as Font from "expo-font";
import NetInfo from "@react-native-community/netinfo";
import NoInternetScreen from "./NoInternetScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [isConnected, setIsConnected] = useState(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

    async function loadFonts() {
      try {
        await Font.loadAsync({
          ...Ionicons.font,
          ...Feather.font,
          ...AntDesign.font,
        });
      } catch (e) {
        console.error("Font loading error:", e);
      } finally {
        setFontsLoaded(true);
      }
    }

    loadFonts();
    return () => unsubscribe();
  }, []);

  const { t } = useTranslation();
  // {t("")}
  const [token, setToken] = useState();
  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    //& Get FCM token
    registerForPushNotificationsAsync().then((t) => setToken(t));

    //& Listen for incoming notifications (foreground)
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log(
          "📩 Full Notification Object:",
          JSON.stringify(notification, null, 2)
        );

        // Most useful parts 👇
        // console.log("🔔 Title:", notification.request.content.title);
        // console.log("📝 Body:", notification.request.content.body);
        // console.log("📦 Data:", notification.request.content.data);
      });

    //& Listen for user tapping on notification
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(
          "👆 Notification Response:",
          JSON.stringify(response, null, 2)
        );

        // Data you sent from backend is usually here 👇
        console.log(
          "📦 Response Data:",
          response.notification.request.content.data
        );
      });

    //& Cleanup notifications
    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(
          notificationListener.current
        );
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === "android") {
      Notifications.setNotificationChannelAsync("high_importance_channel", {
        name: "High Importance Notifications",
        importance: Notifications.AndroidImportance.HIGH,
        sound: "default",
      });
    }

    Notifications.requestPermissionsAsync();
  }, []);

  if (isConnected === null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  if (!isConnected) {
    return <NoInternetScreen />;
  }

  return (
    <ThemeProvider>
      <Toast />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen
            name="languageSelectionScreen"
            component={LanguageSelectionScreen}
          />
          <Stack.Screen name="onboarding" component={Onboarding} />
          <Stack.Screen name="loginOnbording" component={LoginOnboarding} />
          <Stack.Screen name="login" component={UserLogin} />
          <Stack.Screen name="otp" component={OtpScreen} />
          <Stack.Screen name="VerifyLoginOTP" component={VerifyLoginOTP} />
          <Stack.Screen name="userregister" component={UserRegister} />
          <Stack.Screen name="successful" component={SuccessfulScreen} />
          <Stack.Screen name="bottomTab" component={TabNavigator} />
          <Stack.Screen name="Products" component={Products} />
          <Stack.Screen name="All_categories" component={All_categories} />
          <Stack.Screen
            name="ProductDetailScreen"
            component={ProductDetailScreen}
            options={{
              title: t("Product Details"),
              headerShown: true,
              headerStyle: {
                backgroundColor: "#6C63FF",
                height: 100,
              },
              headerTintColor: "#fff",
              headerTitleStyle: {
                fontWeight: "bold",
                fontSize: 20,
                marginTop: 10,
              },
              headerBackTitle: "Back",
              // headerTitleAlign: "center"
            }}
          />
          <Stack.Screen name="updateProfile" component={UpdateProfileScreen} />
          <Stack.Screen
            name="ShippingAddressList"
            component={ShippingAddressListScreen}
          />
          <Stack.Screen name="AddAddressMap" component={AddAddressMapScreen} />
          <Stack.Screen
            name="ManualAddressForm"
            component={ManualAddressFormScreen}
          />
          <Stack.Screen
            name="LocationNotFound"
            component={LocationNotFoundScreen}
          />
          <Stack.Screen name="Notification" component={NotificationScreen} />
          <Stack.Screen
            name="FeedbackCommunity"
            component={FeedbackCommunity}
          />
          <Stack.Screen name="PersonalFeedback" component={PersonalFeedback} />
          <Stack.Screen name="WriteFeedback" component={WriteFeedback} />
          <Stack.Screen name="ChatBot" component={ChatBotScreen} />
          <Stack.Screen
            name="ProductTrackerScreen"
            component={ProductTrackerScreen}
          />
          <Stack.Screen name="settings" component={ProductTrackerScreen} />
          {/* <Stack.Screen name="AllOrders" component={AllOrders} /> */}
          <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
          <Stack.Screen name="GetUserNumber" component={GetUserNumber} />
          <Stack.Screen
            name="FilteredProductScreen"
            component={FilteredProductScreen}
          />
          <Stack.Screen
            name="TermsAndConditions"
            component={TermsAndConditions}
          />
          <Stack.Screen name="BuyAllScreen" component={BuyAllScreen} />
          <Stack.Screen
            name="OtherCategoryProducts"
            component={OtherCategoryProducts}
          />
          <Stack.Screen name="ProductList" component={ProductList} />
          <Stack.Screen name="ReturnProduct" component={ReturnProduct} />
          <Stack.Screen
            name="AllReturnProducts"
            component={AllReturnProducts}
          />
        </Stack.Navigator>
        <StatusBar barStyle={"dark-content"} backgroundColor={"transparent"} />
      </NavigationContainer>
    </ThemeProvider>
  );
}
