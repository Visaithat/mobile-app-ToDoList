import React, { JSX, useEffect, useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import OnboardingScreen from "../screems/OnboardingScreen";
import LoginScreen from "../screems/LoginScreen";
import SignupScreen from "../screems/SignupScreen";
import ProfileScreen from "../screems/ProfileScreen";
import TaskScreen from "../screems/TaskScreen";
import { createNativeStackNavigator, NativeStackScreenProps } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View } from "react-native";

// ✅ Define types for navigation
export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Signup: undefined;
  Main: undefined;
};

export type RootTabParamList = {
  Tasks: undefined;
  Profile: undefined;
};

type TabNavigationProps = {
  handleLogout: () => void;
};
const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

function TabNavigation({ handleLogout }: TabNavigationProps): JSX.Element {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          height: 120,
          paddingBottom: 5,
          paddingTop: 5,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap =
            route.name === "Tasks" ? "checkmark-done" : "person";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Tasks" component={TaskScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function Navigation(): JSX.Element {
  const [loading, setLoading] = useState(true);
  const [firstLaunch, setFirstLaunch] = useState<boolean | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const checkData = async () => {
      const onboarded = await AsyncStorage.getItem("onboarded");
      const logged = await AsyncStorage.getItem("loggedIn");

      setFirstLaunch(onboarded === null); // true if never seen
      setIsLoggedIn(logged === "true");
      setLoading(false);
    };
    checkData();
  }, []);

  // Function to update onboarding status
  const completeOnboarding = () => {
    setFirstLaunch(false);
  };

  // Function to handle login
  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  // Function to handle logout
  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  if (loading) return <></>; // could replace with splash screen

  // Determine initial route
  const getInitialRouteName = (): keyof RootStackParamList => {
    if (firstLaunch) return "Onboarding";
    if (isLoggedIn) return "Main";
    return "Login";
  };

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={getInitialRouteName()}
      >
        <Stack.Screen
          name="Onboarding"
          children={(props) => (
            <OnboardingScreen {...props} completeOnboarding={completeOnboarding} />
          )}
        />
        <Stack.Screen
          name="Login"
          children={(props) => (
            <LoginScreen {...props} handleLogin={handleLogin} />
          )}
        />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen
          name="Main"
          children={(props) => (
            <TabNavigation {...props} handleLogout={handleLogout} />
          )}
        />
      </Stack.Navigator>

      {/* Safe area bottom inset fix */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: insets.bottom,
          backgroundColor: "black", // match tab bar color
        }}
      />
    </NavigationContainer>
  );
}
