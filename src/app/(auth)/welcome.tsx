import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { View, Text, Pressable } from '@/tw'

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets()

  return (
    <View
      className="flex-1 bg-primary"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      {/* Top half — branding */}
      <View className="flex-1 items-center justify-center px-8 gap-6">
        <View className="w-28 h-28 rounded-3xl bg-primary-light items-center justify-center border border-accent/30">
          <Ionicons name="keypad" size={52} color="#E94560" />
        </View>

        <Text className="text-4xl font-bold text-white tracking-tight text-center">
          USSD Dial
        </Text>

        <Text className="text-lg text-accent text-center leading-7">
          Dial any USSD code with one tap
        </Text>
      </View>

      {/* Bottom half — CTAs */}
      <View className="px-6 pb-4 gap-4">
        <Pressable
          className="bg-accent rounded-2xl py-5 items-center active:opacity-80"
          onPress={() => router.push('/(auth)/onboarding')}
        >
          <Text className="text-white font-bold text-lg">Get Started</Text>
        </Pressable>

        <Pressable
          className="items-center py-3 active:opacity-70"
          onPress={() => router.push('/(auth)/login')}
        >
          <Text className="text-white text-base">
            Already have an account?{' '}
            <Text className="text-accent font-semibold">Sign in</Text>
          </Text>
        </Pressable>
      </View>
    </View>
  )
}
