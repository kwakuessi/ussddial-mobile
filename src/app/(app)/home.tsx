import { useEffect } from 'react'
import { View, Text } from '@/tw'
import { useOnboardingStore } from '@/store/onboarding'

export default function HomeScreen() {
  const { reset } = useOnboardingStore()

  useEffect(() => {
    reset()
  }, [reset])

  return (
    <View className="flex-1 items-center justify-center bg-primary">
      <Text className="text-2xl font-bold text-white">Favourites</Text>
    </View>
  )
}
