import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  if (!Device.isDevice) {
    console.error("Must use physical device for Push Notifications");
    return;
  }

  // Request permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.error("Failed to get push token!");
    return;
  }

  try {
    // Expo push token
    const pushTokenData = await Notifications.getExpoPushTokenAsync({
      projectId:
        Constants.expoConfig?.extra?.eas?.projectId ||
        "1864d8d3-ab48-4a21-b3fe-c06d2d43e86b",
    });
    console.log("📲 Expo Push Token:", pushTokenData.data);

    // Device push token (FCM/APNs)
    const deviceToken = await Notifications.getDevicePushTokenAsync();
    console.log(
      Platform.OS === "ios"
        ? "🍏 iOS APNs Token / FCM Token:"
        : "🤖 Android FCM Token:",
      deviceToken.data
    );
    token = deviceToken.data;
  } catch (error) {
    console.error("Error getting push token:", error);
  }

  // Android notification channel (keep existing)
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  return token;
}

export async function registerForPushNotificationsAsyncAlternative() {
  let token;

  if (!Device.isDevice || Platform.OS === "web") {
    console.log("Not a physical device - skipping push notifications");
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.warn("Permission not granted for notifications!");
    return;
  }

  try {
    token = (
      await Notifications.getExpoPushTokenAsync({
        projectId:
          Constants.expoConfig?.extra?.eas?.projectId ||
          "1864d8d3-ab48-4a21-b3fe-c06d2d43e86b",
      })
    ).data;
    console.log("📲Push Token:", token);
  } catch (error) {
    console.error("Push token error:", error);
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  return token;
}
