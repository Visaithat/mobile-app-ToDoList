import React, { useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

// Define navigation stack param list
type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  Profile: undefined;
};

// Props for ProfileScreen
type Props = NativeStackScreenProps<RootStackParamList, "Profile"> & {
  handleLogout?: () => void;
};

const ProfileScreen: React.FC<Props> = ({ navigation, handleLogout }) => {
  const handleLogoutPress = useCallback(() => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await AsyncStorage.multiRemove(["loggedIn", "userName", "userEmail"]);

            if (handleLogout) {
              handleLogout();
            }

            navigation.replace("Login");
          } catch (error) {
            console.error("Error during logout:", error);
          }
        },
      },
    ]);
  }, [navigation, handleLogout]);

  return (
    <View className="flex-1 bg-background">
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="flex-1 px-6">
            {/* Header */}
            <View className="mt-4 mb-8">
              <Text className="text-3xl font-black text-primary mb-2">Profile</Text>
              <Text className="text-gray-600">Your account information</Text>
            </View>

            {/* User Info Card */}
            <View className="bg-white rounded-3xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
              <View className="bg-gradient-to-r from-primary to-secondary p-6">
                <View className="flex-row items-center">
                  <View className="bg-white/20 p-4 rounded-2xl mr-4">
                    <Ionicons name="person" size={32} color="white" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-2xl font-bold text-black mb-1">Yao</Text>
                    <Text className="text-blue-100 text-base">Yao@gmail.com</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Settings Section */}
            <View className="bg-white rounded-3xl shadow-sm border border-gray-100 p-4 mb-6 overflow-hidden">
              <View className="p-4 border-b border-gray-100">
                <Text className="text-lg font-bold text-gray-800">Settings</Text>
              </View>

              <View className="flex-row items-center mt-4">
                <View className="bg-primary/10 p-3 rounded-2xl mr-4">
                  <Ionicons name="notifications" size={24} color="#2563eb" />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-gray-800 mb-1">Notification</Text>
                  <Text className="text-sm text-gray-500">Make an access notifications</Text>
                </View>
              </View>

              <View className="flex-row items-center mt-6">
                <View className="bg-primary/10 p-3 rounded-2xl mr-4">
                  <Ionicons name="lock-closed" size={24} color="#2563eb" />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-gray-800 mb-1">Change Password</Text>
                  <Text className="text-sm text-gray-500">Make change new password</Text>
                </View>
              </View>
            </View>

            {/* App Information */}
            <View className="bg-white rounded-3xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
              <View className="p-4 border-b border-gray-100">
                <Text className="text-lg font-bold text-gray-800">About</Text>
              </View>

              <View className="p-4">
                <Text className="text-gray-600 mb-2">
                  This app helps you manage your tasks efficiently and stay organized.
                </Text>
                <Text className="text-gray-600 mb-2">Version: 1.0.0</Text>
                <Text className="text-gray-600">Developed by Yao</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Logout Button - Fixed at Bottom */}
        <View className="px-6 pb-6 pt-4 bg-background border-t border-gray-100">
          <TouchableOpacity
            onPress={handleLogoutPress}
            className="bg-red-500 py-4 rounded-2xl shadow-sm"
            activeOpacity={0.8}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="log-out-outline" size={24} color="white" />
              <Text className="text-white font-bold text-lg ml-2">Logout</Text>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default ProfileScreen;
