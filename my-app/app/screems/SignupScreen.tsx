import React, { useState, useCallback } from "react";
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
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

// Define navigation stack param list
type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  Signup: undefined;
};

// Props for SignupScreen
type Props = NativeStackScreenProps<RootStackParamList, "Signup"> & {
  handleLogin?: () => void;
};

// Form data type
type FormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

// Errors type
type FormErrors = Partial<Record<keyof FormData, string>>;

// Props for CustomInput
type CustomInputProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  error?: string;
  showPasswordToggle?: boolean;
  onTogglePassword?: () => void;
  showPassword?: boolean;
};

// Custom Input Component
const CustomInput: React.FC<CustomInputProps> = React.memo(
  ({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry = false,
    keyboardType = "default",
    error,
    showPasswordToggle = false,
    onTogglePassword,
    showPassword = false,
  }) => (
    <View className="mb-4">
      <Text className="text-gray-700 text-sm font-medium mb-2">{label}</Text>
      <View
        className={`border rounded-lg px-3 py-3 flex-row items-center ${
          error ? "border-red-500" : "border-gray-200"
        }`}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
          autoComplete={keyboardType === "email-address" ? "email" : "off"}
          className="flex-1 text-gray-900 text-base"
          returnKeyType="next"
          blurOnSubmit={false}
        />
        {showPasswordToggle && (
          <TouchableOpacity
            onPress={onTogglePassword}
            className="ml-2"
            activeOpacity={0.7}
          >
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color="#9CA3AF"
            />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text className="text-red-500 text-sm mt-1">{error}</Text>}
    </View>
  )
);

const SignupScreen: React.FC<Props> = ({ navigation, handleLogin }) => {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const updateField = useCallback(
    (field: keyof FormData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: "" }));
      }
    },
    [errors]
  );

  const validateForm = useCallback(() => {
    const newErrors: FormErrors = {};
    const { name, email, password, confirmPassword } = formData;

    if (!name.trim()) {
      newErrors.name = "Name is required";
    } else if (name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(async () => {
    Keyboard.dismiss();

    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fix the errors before submitting.");
      return;
    }

    setIsLoading(true);
    try {
      const { name, email, password } = formData;
      console.log("Creating account with:", { name, email });

      await new Promise((resolve) => setTimeout(resolve, 2000));

      await Promise.all([
        AsyncStorage.setItem("loggedIn", "true"),
        AsyncStorage.setItem("userName", name),
        AsyncStorage.setItem("userEmail", email),
        AsyncStorage.setItem("onboarded", "true"),
      ]);

      if (handleLogin) {
        handleLogin();
      }

      Alert.alert("Success!", "Your account has been created successfully.", [
        {
          text: "Continue",
          onPress: () => navigation.replace("Main"),
        },
      ]);
    } catch (error) {
      console.error("Signup error:", error);
      Alert.alert(
        "Error",
        "Failed to create account. Please check your connection and try again.",
        [{ text: "OK" }]
      );
    } finally {
      setIsLoading(false);
    }
  }, [formData, validateForm, handleLogin, navigation]);

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const toggleConfirmPasswordVisibility = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  const dismissKeyboard = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  const navigateToLogin = useCallback(() => {
    navigation.navigate("Login");
  }, [navigation]);

  const goBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <TouchableWithoutFeedback onPress={dismissKeyboard}>
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <View className="flex-1 px-6">
              {/* Header */}
              <View className="mt-8 mb-8">
                <View className="flex-row items-center mb-4">
                  <TouchableOpacity
                    onPress={goBack}
                    className="mr-3 p-2 rounded-lg bg-white shadow-sm"
                    activeOpacity={0.7}
                  >
                    <Ionicons name="arrow-back" size={20} color="#374151" />
                  </TouchableOpacity>
                  <Text className="text-2xl font-bold text-blue-600">
                    Create Account
                  </Text>
                </View>
                <Text className="text-gray-500 text-base ml-12">
                  Sign up to start organizing your tasks efficiently
                </Text>
              </View>

              {/* Form */}
              <View className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <CustomInput
                  label="Full Name"
                  value={formData.name}
                  onChangeText={(value) => updateField("name", value)}
                  placeholder="Enter your full name"
                  error={errors.name}
                />
                <CustomInput
                  label="Email Address"
                  value={formData.email}
                  onChangeText={(value) => updateField("email", value)}
                  placeholder="Enter your email"
                  keyboardType="email-address"
                  error={errors.email}
                />
                <CustomInput
                  label="Password"
                  value={formData.password}
                  onChangeText={(value) => updateField("password", value)}
                  placeholder="Create a password (min. 6 characters)"
                  secureTextEntry={!showPassword}
                  error={errors.password}
                  showPasswordToggle
                  onTogglePassword={togglePasswordVisibility}
                  showPassword={showPassword}
                />
                <CustomInput
                  label="Confirm Password"
                  value={formData.confirmPassword}
                  onChangeText={(value) =>
                    updateField("confirmPassword", value)
                  }
                  placeholder="Confirm your password"
                  secureTextEntry={!showConfirmPassword}
                  error={errors.confirmPassword}
                  showPasswordToggle
                  onTogglePassword={toggleConfirmPasswordVisibility}
                  showPassword={showConfirmPassword}
                />

                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={isLoading}
                  className={`py-4 rounded-lg items-center mt-4 ${
                    isLoading ? "bg-blue-400" : "bg-blue-600"
                  }`}
                  activeOpacity={0.8}
                >
                  {isLoading ? (
                    <View className="flex-row items-center">
                      <ActivityIndicator color="white" size="small" />
                      <Text className="text-white text-base font-semibold ml-2">
                        Creating account...
                      </Text>
                    </View>
                  ) : (
                    <Text className="text-white text-base font-semibold">
                      Create Account
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Sign In Link */}
              <View className="items-center mb-8">
                <Text className="text-gray-500 text-sm mb-2">
                  Already have an account?
                </Text>
                <TouchableOpacity
                  onPress={navigateToLogin}
                  activeOpacity={0.7}
                  className="py-2 px-4"
                >
                  <Text className="text-blue-600 text-base font-medium">
                    Sign in here
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default SignupScreen;
