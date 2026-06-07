import { useState, useEffect } from 'react'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { View, Text, Pressable } from '@/tw'
import { useOnboardingStore } from '@/store/onboarding'

type Phase = 'loading' | 'reveal'

type ChecklistItem = {
  icon: string
  label: string
}

export default function LoadingScreen() {
  const { country, selectedNetworkNames } = useOnboardingStore()
  const insets = useSafeAreaInsets()

  const countryName = country?.name ?? 'your country'
  const networkName = selectedNetworkNames[0] ?? 'your network'

  const subtexts: string[] = [
    'Setting up your account...',
    `Loading ${networkName} ${countryName} codes...`,
    'Preparing your shortcuts...',
    'Almost ready...',
  ]

  const checklistItems: ChecklistItem[] = [
    { icon: '✅', label: 'Account created' },
    { icon: '✅', label: `Country detected — ${countryName}` },
    { icon: '✅', label: `Network confirmed — ${networkName}` },
    { icon: '✅', label: 'USSD codes loaded' },
    { icon: '⏳', label: 'Setting up your shortcuts...' },
  ]

  const [phase, setPhase] = useState<Phase>('loading')
  const [percent, setPercent] = useState(0)
  const [visibleCount, setVisibleCount] = useState(0)
  const [subtextIndex, setSubtextIndex] = useState(0)

  useEffect(() => {
    // 0 → 100 over 2000ms (100 steps × 20ms each)
    const percentTimer = setInterval(() => {
      setPercent(p => (p >= 100 ? 100 : p + 1))
    }, 20)

    // Each checklist item appears 500ms after the previous
    const itemTimers: ReturnType<typeof setTimeout>[] = checklistItems.map((_, i) =>
      setTimeout(() => setVisibleCount(i + 1), i * 500),
    )

    // Subtext rotates every 700ms
    const subtextTimer = setInterval(() => {
      setSubtextIndex(i => (i + 1) % subtexts.length)
    }, 700)

    // Reveal after minimum 2000ms — using 2500ms so last item is visible briefly
    const revealTimer = setTimeout(() => setPhase('reveal'), 2500)

    return () => {
      clearInterval(percentTimer)
      clearInterval(subtextTimer)
      itemTimers.forEach(t => clearTimeout(t))
      clearTimeout(revealTimer)
    }
  }, []) // intentional: runs once on mount; values are stable for the duration

  // ── PART 2: Reveal ──────────────────────────────────────────────────────────
  if (phase === 'reveal') {
    return (
      <View
        className="flex-1 bg-primary items-center px-6"
        style={{
          paddingTop: insets.top + 40,
          paddingBottom: Math.max(insets.bottom, 24),
        }}
      >
        <View className="flex-1 items-center justify-center w-full">
          {/* Large checkmark circle */}
          <View className="w-32 h-32 rounded-full bg-white items-center justify-center mb-10">
            <Ionicons name="checkmark-circle" size={88} color="#22C55E" />
          </View>

          <Text className="text-4xl font-bold text-white text-center mb-4 leading-tight">
            You are all set!
          </Text>

          <Text className="text-base text-gray-500 text-center leading-7">
            Your {networkName} codes are ready.{'\n'}
            Save your first favourite below.
          </Text>
        </View>

        <Pressable
          className="w-full bg-white py-5 rounded-2xl items-center active:opacity-80"
          onPress={() => router.push('/(auth)/first-favourite')}
        >
          <Text className="font-bold text-lg text-primary">Continue</Text>
        </Pressable>
      </View>
    )
  }

  // ── PART 1: Loading ─────────────────────────────────────────────────────────
  return (
    <View
      className="flex-1 bg-primary px-6"
      style={{
        paddingTop: insets.top + 32,
        paddingBottom: Math.max(insets.bottom, 24),
      }}
    >
      <View className="flex-1 items-center justify-center">
        {/* Percentage counter */}
        <Text className="text-8xl font-bold text-white mb-3">{percent}%</Text>

        {/* Rotating subtext */}
        <Text className="text-base text-gray-500 text-center mb-12">
          {subtexts[subtextIndex]}
        </Text>

        {/* Checklist card — items appear one by one */}
        {visibleCount > 0 && (
          <View className="w-full bg-white rounded-3xl p-6">
            {checklistItems.slice(0, visibleCount).map((item, index) => (
              <View
                key={index}
                className={`flex-row items-center${index < visibleCount - 1 ? ' mb-4' : ''}`}
              >
                <Text className="text-2xl mr-3">{item.icon}</Text>
                <Text className="text-gray-800 text-base font-medium flex-1">
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  )
}
