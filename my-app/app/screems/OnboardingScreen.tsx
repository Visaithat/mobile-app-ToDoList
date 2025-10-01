import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Animated,
  ListRenderItem,
  ViewToken,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../Navigation";

const { width } = Dimensions.get("window");

type Slide = {
  id: string;
  title: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const slides: Slide[] = [
  {
    id: "1",
    title: "Welcome to Tasks",
    desc: "Your smart companion to organize tasks and boost productivity.",
    icon: "rocket-outline",
  },
  {
    id: "2",
    title: "Manage Your Tasks ",
    desc: "Easily create, edit, and complete tasks with just a few taps.",
    icon: "checkmark-done-circle-outline",
  },
  {
    id: "3",
    title: "Stay on task ",
    desc: "Track your progress and achieve your goals efficiently.",
    icon: "stats-chart-outline",
  },
];

// Props for this screen
type Props = NativeStackScreenProps<RootStackParamList, "Onboarding"> & {
  completeOnboarding?: () => void;
};

export default function OnboardingScreen({ navigation, completeOnboarding }: Props) {
  const scrollX = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleFinish = async () => {
    await AsyncStorage.setItem("onboarded", "true");
    if (completeOnboarding) completeOnboarding();
    navigation.replace("Login");
  };

  const viewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index!);
      }
    }
  ).current;

  const renderItem: ListRenderItem<Slide> = ({ item }) => (
    <View style={{ width }} className="justify-center items-center px-6">
      <View className="bg-primaryLight rounded-full p-8 mb-8">
        <Ionicons name={item.icon} size={80} color="#2563eb" />
      </View>
      <Text className="text-2xl font-bold text-primaryDark mb-3 text-center">
        {item.title}
      </Text>
      <Text className="text-base text-gray-600 text-center leading-6">
        {item.desc}
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 bg-gray-50">
        {/* Top-right Skip / Get Started */}
        <View className="absolute top-6 right-6 z-10">
          {currentIndex === slides.length - 1 ? (
            <TouchableOpacity onPress={handleFinish}>
              <Text className="text-primary text-base font-semibold">
                Get Started
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handleFinish}>
              <Text className="text-primary text-base font-semibold">Skip</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Slides */}
        <FlatList
          data={slides}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          onViewableItemsChanged={viewableItemsChanged}
          viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        />

        {/* Pagination Dots */}
        <View className="flex-row justify-center items-center mb-10">
          {slides.map((_, i) => (
            <View
              key={i}
              className={`h-2 rounded-full mx-1 ${
                i === currentIndex ? "w-6 bg-primary" : "w-2 bg-gray-300"
              }`}
            />
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
