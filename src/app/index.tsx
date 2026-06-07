import { View, Text } from "@/tw";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-primary">
      <Text className="text-2xl font-bold text-white">USSD Dial</Text>
      <Text className="mt-2 text-accent">NativeWind v5 is working</Text>
    </View>
  );
}
