import React, { useContext } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Icon from "react-native-vector-icons/Ionicons";
import { Ionicons, Feather, AntDesign } from "@expo/vector-icons";

import { View, Dimensions, TouchableOpacity } from "react-native";
import Home from "../../screens/BottomTab/Home/index";
import Menu from "../../screens/BottomTab/Menu/index";
import Notification from "../../screens/Notification/index";
import Settings from "../../screens/BottomTab/Settings/index";
import Wishlist from "../../screens/BottomTab/Wishlist/index";
import AddToCart from "../../screens/BottomTab/AddToCart";
import AllOrders from "../../screens/AllOrdersScreen/AllOrders";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";
import { SafeAreaView } from "react-native-safe-area-context";

const Tab = createBottomTabNavigator();
const { width, height } = Dimensions.get("window");
const isTablet = Math.min(width, height) >= 600;

const ICON_SIZE = isTablet ? 28 : 26;
const TAB_BAR_HEIGHT = isTablet ? 30 : 50;
const DOT_SIZE = isTablet ? 6 : 8;
const INDICATOR_WIDTH = isTablet ? 18 : 20;

const TabNavigator = () => {
  const { colors, darkMode } = useContext(ThemeContext);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: true,
          headerStyle: {
            backgroundColor: colors.background,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTitleStyle: {
            fontSize: isTablet ? 26 : 22,
            fontWeight: "bold",
            color: colors.text,
          },
          tabBarShowLabel: false,
          tabBarStyle: {
            height: TAB_BAR_HEIGHT,
            backgroundColor: colors.background,
            borderTopWidth: 1.2,
            borderColor: colors.modal,
            paddingTop: 5,
            elevation: 0,
          },
          tabBarButton: (props) => (
            <TouchableOpacity {...props} activeOpacity={1} />
          ),
          tabBarIcon: ({ focused }) => {
            let iconName = "";
            let showDot = false;

            switch (route.name) {
              case "Home":
                iconName = focused ? "home" : "home";
                break;
              case t("Wishlist"):
                iconName = focused ? "heart" : "heart";
                break;
              case "AllOrders":
                iconName = focused ? "menu" : "menu";
                break;
              case t("Cart"):
                iconName = focused ? "shopping-bag" : "shopping-bag";
                showDot = true;
                break;
              case "Settings":
                iconName = focused ? "settings" : "settings";
                break;
            }

            return (
              <View style={{ alignItems: "center", justifyContent: "center" }}>
                {/* Icon container with centered background */}
                <View
                  style={{
                    alignItems: "center",
                    justifyContent: "center",
                    width: ICON_SIZE + 16,
                    height: ICON_SIZE + 16,
                    borderRadius: (ICON_SIZE + 16) / 2,
                    backgroundColor: focused
                      ? `${colors.buttonBackground}15`
                      : "transparent",
                  }}
                >
                  <Feather
                    name={iconName}
                    size={ICON_SIZE}
                    color={focused ? colors.buttonBackground : "#888"}
                  />
                  {/* Notification dot for cart */}
                  {showDot && (
                    <View
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        width: DOT_SIZE,
                        height: DOT_SIZE,
                        borderRadius: DOT_SIZE / 2,
                        backgroundColor: colors.activeDot,
                        borderWidth: 1.5,
                        borderColor: colors.background,
                      }}
                    />
                  )}
                </View>
                {/* Bottom indicator line */}
                {focused && (
                  <View
                    style={{
                      position: "absolute",
                      bottom: -8,
                      width: INDICATOR_WIDTH,
                      height: 3,
                      backgroundColor: colors.buttonBackground,
                      borderRadius: 2,
                    }}
                  />
                )}
              </View>
            );
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={Home}
          options={{ headerShown: false }}
        />
        <Tab.Screen
          name={t("Wishlist")}
          component={Wishlist}
          options={{
            headerShown: true,
            headerStyle: {
              borderBottomWidth: 1,
              borderBottomColor: darkMode ? "#444" : "#ccc",
              backgroundColor: colors.background,
            },
            headerTitleStyle: {
              color: colors.text,
            },
          }}
        />
        <Tab.Screen
          name="AllOrders"
          component={AllOrders}
          options={{ headerShown: false }}
        />
        <Tab.Screen name={t("Cart")} component={AddToCart} />
        <Tab.Screen
          name="Settings"
          component={Settings}
          options={{ headerShown: false }}
        />
      </Tab.Navigator>
    </SafeAreaView>
  );
};

export default TabNavigator;




// import React, { useContext } from "react";
// import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// import { Feather } from "@expo/vector-icons";
// import { View, Dimensions, TouchableOpacity } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// // Screens imports
// import Home from "../../screens/BottomTab/Home/index";
// import Settings from "../../screens/BottomTab/Settings/index";
// import Wishlist from "../../screens/BottomTab/Wishlist/index";
// import AddToCart from "../../screens/BottomTab/AddToCart";
// import AllOrders from "../../screens/AllOrdersScreen/AllOrders";

// import { ThemeContext } from "../../constants/Context";
// import { t } from "../../Language/translation/translatelang";

// const Tab = createBottomTabNavigator();
// const { width, height } = Dimensions.get("window");
// const isTablet = Math.min(width, height) >= 600;

// const ICON_SIZE = isTablet ? 28 : 26;
// const TAB_BAR_HEIGHT = isTablet ? 60 : 60; // Thoda height adjust kiya hai for padding
// const DOT_SIZE = isTablet ? 6 : 8;
// const INDICATOR_WIDTH = isTablet ? 18 : 20;

// const TabNavigator = () => {
//   const { colors, darkMode } = useContext(ThemeContext);

//   // 1. Sabhi Tabs ka Data Array (Mapping ke liye)
//   const tabs = [
//     { name: "Home", component: Home, icon: "home", headerShown: false },
//     { name: t("Wishlist"), component: Wishlist, icon: "heart", headerShown: true, hasCustomHeader: true },
//     { name: "AllOrders", component: AllOrders, icon: "menu", headerShown: false },
//     { name: t("Cart"), component: AddToCart, icon: "shopping-bag", showDot: true, headerShown: true },
//     { name: "Settings", component: Settings, icon: "settings", headerShown: false },
//   ];

//   return (
//     <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
//       <Tab.Navigator
//         screenOptions={({ route }) => ({
//           headerStyle: {
//             backgroundColor: colors.background,
//             elevation: 0,
//             shadowOpacity: 0,
//           },
//           headerTitleStyle: {
//             fontSize: isTablet ? 26 : 22,
//             fontWeight: "bold",
//             color: colors.text,
//           },
//           tabBarShowLabel: false,
//           tabBarStyle: {
//             height: TAB_BAR_HEIGHT,
//             backgroundColor: colors.background,
//             borderTopWidth: 1.2,
//             borderColor: colors.modal,
//             paddingTop: 5,
//             elevation: 0,
//           },
//           tabBarButton: (props) => <TouchableOpacity {...props} activeOpacity={1} />,
          
//           // Icon Logic Inside Map Context
//           tabBarIcon: ({ focused }) => {
//             const currentTab = tabs.find((tab) => tab.name === route.name);
//             const iconName = currentTab?.icon || "help-circle";
//             const showDot = currentTab?.showDot || false;

//             return (
//               <View style={{ alignItems: "center", justifyContent: "center" }}>
//                 <View
//                   style={{
//                     alignItems: "center",
//                     justifyContent: "center",
//                     width: ICON_SIZE + 16,
//                     height: ICON_SIZE + 16,
//                     borderRadius: (ICON_SIZE + 16) / 2,
//                     backgroundColor: focused ? `${colors.buttonBackground}15` : "transparent",
//                   }}
//                 >
//                   <Feather
//                     name={iconName}
//                     size={ICON_SIZE}
//                     color={focused ? colors.buttonBackground : "#888"}
//                   />
//                   {showDot && (
//                     <View
//                       style={{
//                         position: "absolute",
//                         top: 4,
//                         right: 4,
//                         width: DOT_SIZE,
//                         height: DOT_SIZE,
//                         borderRadius: DOT_SIZE / 2,
//                         backgroundColor: colors.activeDot,
//                         borderWidth: 1.5,
//                         borderColor: colors.background,
//                       }}
//                     />
//                   )}
//                 </View>
//                 {focused && (
//                   <View
//                     style={{
//                       position: "absolute",
//                       bottom: -8,
//                       width: INDICATOR_WIDTH,
//                       height: 3,
//                       backgroundColor: colors.buttonBackground,
//                       borderRadius: 2,
//                     }}
//                   />
//                 )}
//               </View>
//             );
//           },
//         })}
//       >
//         {/* 2. Mapping through the tabs array */}
//         {tabs.map((item, index) => (
//           <Tab.Screen
//             key={index}
//             name={item.name}
//             component={item.component}
//             options={{
//               headerShown: item.headerShown,
//               // Specific styles for Wishlist or other tabs
//               ...(item.hasCustomHeader && {
//                 headerStyle: {
//                   borderBottomWidth: 1,
//                   borderBottomColor: darkMode ? "#444" : "#ccc",
//                   backgroundColor: colors.background,
//                 },
//               }),
//             }}
//           />
//         ))}
//       </Tab.Navigator>
//     </SafeAreaView>
//   );
// };

// export default TabNavigator;
