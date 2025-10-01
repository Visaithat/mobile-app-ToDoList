import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../Navigation"; // 👈 adjust import path if different

// ✅ Props type for this screen
type LoginScreenProps = NativeStackScreenProps<RootStackParamList, "Login"> & {
  handleLogin?: () => void;
};

// ✅ Errors type
type FormErrors = {
  email?: string;
  password?: string;
};

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation, handleLogin }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Email is invalid";

    if (!password.trim()) newErrors.password = "Password is required";
    else if (password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (): Promise<void> => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const formData = { email, password };
      console.log("formData: ", formData);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Save login state
      await AsyncStorage.setItem("loggedIn", "true");
      await AsyncStorage.setItem("userEmail", email);

      // Update navigation state if function provided
      if (handleLogin) {
        handleLogin();
      }

      // Navigate to main app
      navigation.replace("Main");
    } catch (error) {
      console.log("Login error: ", error);
      Alert.alert("Error", "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="flex-1 px-6">
            {/* Header */}
            <View className="mt-8 mb-8">
              <View className="flex-row items-center mb-4">
                <Text className="text-2xl font-bold text-blue-600">Sign In</Text>
              </View>
              <Text className="text-gray-500 text-base ml-12">
                Sign in to your account to continue your tasks.
              </Text>
            </View>

            {/* Form Container */}
            <View className="bg-white rounded-2xl shadow-sm p-6 mb-6">
              {/* Email Input */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Email Address
                </Text>
                <View
                  className={`border rounded-lg px-3 py-3 ${
                    errors.email ? "border-red-500" : "border-gray-200"
                  }`}
                >
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    className="text-gray-900 text-base"
                  />
                </View>
                {errors.email && (
                  <Text className="text-red-500 text-sm mt-1">{errors.email}</Text>
                )}
              </View>

              {/* Password Input */}
              <View className="mb-6">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Password
                </Text>
                <View
                  className={`border rounded-lg px-3 py-3 flex-row items-center ${
                    errors.password ? "border-red-500" : "border-gray-200"
                  }`}
                >
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    className="flex-1 text-gray-900 text-base"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="ml-2"
                  >
                    <Ionicons
                      name={showPassword ? "eye-off" : "eye"}
                      size={20}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                </View>
                {errors.password && (
                  <Text className="text-red-500 text-sm mt-1">
                    {errors.password}
                  </Text>
                )}
              </View>

              {/* Login Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={isLoading}
                className={`py-4 rounded-lg items-center ${
                  isLoading ? "bg-blue-400" : "bg-blue-500"
                }`}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <View className="flex-row items-center">
                    <ActivityIndicator color="white" size="small" />
                    <Text className="text-white text-base font-semibold ml-2">
                      Signing In...
                    </Text>
                  </View>
                ) : (
                  <Text className="text-white text-base font-semibold">
                    Sign In
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Sign Up Link */}
            <View className="items-center">
              <Text className="text-gray-500 text-sm mb-2">
                Don't have an account?
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("Signup")}
                activeOpacity={0.7}
              >
                <Text className="text-blue-500 text-sm font-medium">Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;
