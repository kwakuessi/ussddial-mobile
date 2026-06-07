import { useState, useEffect } from 'react'
import { FlatList, ActivityIndicator, ListRenderItemInfo } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { View, Text, Pressable } from '@/tw'
import { supabase } from '@/lib/supabase'
import { useOnboardingStore } from '@/store/onboarding'
import { useAuthStore } from '@/store/auth'
import { networkConfig } from '@/constants/networks'
import { maskUSSD } from '@/lib/ussd'
import type { Network, SystemUSSD } from '@/types'

const VALID_NETWORKS = [
  'MTN',
  'Telecel',
  'AirtelTigo',
  'Vodafone',
  'Glo',
  'Etisalat',
  'Other',
] as const

function toNetwork(value: string): Network {
  const trimmed = value.trim()
  const exact = (VALID_NETWORKS as readonly string[]).find(
    (n) => n.toLowerCase() === trimmed.toLowerCase(),
  )
  if (exact) return exact as Network
  const lower = trimmed.toLowerCase()
  if (lower.includes('mtn')) return 'MTN'
  if (lower.includes('telecel')) return 'Telecel'
  if (lower.includes('airtel') || lower.includes('tigo')) return 'AirtelTigo'
  if (lower.includes('vodafone')) return 'Vodafone'
  if (lower.includes('glo')) return 'Glo'
  if (lower.includes('etisalat')) return 'Etisalat'
  return 'Other'
}

type RowState = {
  visible: boolean
  favourited: boolean
  saving: boolean
}

export default function FirstFavouriteScreen() {
  const insets = useSafeAreaInsets()
  const { country, selectedNetworkNames } = useOnboardingStore()
  const { user } = useAuthStore()

  const primaryNetworkName = selectedNetworkNames[0] ?? ''
  const network = toNetwork(primaryNetworkName)
  const config = networkConfig[network]
  const circleTextColor = network === 'MTN' ? '#1A1A2E' : '#FFFFFF'

  const [codes, setCodes] = useState<SystemUSSD[]>([])
  const [loading, setLoading] = useState(true)
  const [rowStates, setRowStates] = useState<Record<string, RowState>>({})
  const [toast, setToast] = useState('')

  const hasFavourited = Object.values(rowStates).some((r) => r.favourited)

  useEffect(() => {
    if (!country) {
      setLoading(false)
      return
    }
    supabase
      .from('system_ussd')
      .select('*')
      .eq('network', network)
      .eq('country_code', country.code)
      .eq('is_active', true)
      .limit(8)
      .then(({ data }) => {
        if (data) {
          setCodes(data as SystemUSSD[])
          const initial: Record<string, RowState> = {}
          ;(data as SystemUSSD[]).forEach((item) => {
            initial[item.id] = { visible: false, favourited: false, saving: false }
          })
          setRowStates(initial)
        }
        setLoading(false)
      })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps — runs once on mount; country/network are stable for this screen

  const toggleVisible = (id: string) => {
    setRowStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], visible: !prev[id].visible },
    }))
  }

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }

  const toggleFavourite = async (code: SystemUSSD) => {
    const state = rowStates[code.id]
    if (!state || state.saving || state.favourited) return

    setRowStates((prev) => ({
      ...prev,
      [code.id]: { ...prev[code.id], saving: true },
    }))

    const { error } = await supabase.from('user_ussd').insert({
      user_id: user?.id,
      label: code.label,
      ussd: code.ussd_template,
      network: code.network,
      country_code: code.country_code,
      is_favourite: true,
      is_private: false,
      icon: code.icon ?? null,
    })

    if (error) {
      setRowStates((prev) => ({
        ...prev,
        [code.id]: { ...prev[code.id], saving: false },
      }))
      showToast('Could not save. Please try again.')
      return
    }

    setRowStates((prev) => ({
      ...prev,
      [code.id]: { ...prev[code.id], favourited: true, saving: false },
    }))
    showToast('Added to favourites!')
  }

  return (
    <View className="flex-1 bg-primary" style={{ paddingTop: insets.top }}>
      {/* Progress bar — nearly full */}
      <View className="h-1 bg-gray-800 mx-6 mt-3 rounded-full overflow-hidden">
        <View className="h-full bg-accent rounded-full" style={{ width: '90%' }} />
      </View>

      {/* Header */}
      <View className="px-6 pt-6 pb-4">
        <Text className="text-3xl font-bold text-white mb-2 leading-tight">
          Here are your {network} codes
        </Text>
        <Text className="text-base text-gray-500">
          Tap the ❤️ on any code to save it as a favourite
        </Text>
      </View>

      {/* Toast */}
      {toast ? (
        <View className="mx-6 mb-2 bg-success px-4 py-3 rounded-2xl">
          <Text className="text-white font-semibold text-sm text-center">{toast}</Text>
        </View>
      ) : null}

      {/* Code list */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#E94560" />
        </View>
      ) : codes.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-gray-500 text-base text-center leading-7">
            No {network} codes found for {country?.name ?? 'your country'}.{'\n'}
            You can add your own from the app.
          </Text>
        </View>
      ) : (
        <FlatList
          data={codes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
          extraData={rowStates}
          renderItem={({ item }: ListRenderItemInfo<SystemUSSD>) => {
            const state = rowStates[item.id] ?? {
              visible: false,
              favourited: false,
              saving: false,
            }
            return (
              <View className="bg-primary-light border border-gray-800 rounded-2xl p-4 mb-3">
                <View className="flex-row items-center">
                  {/* Network circle */}
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: config.color }}
                  >
                    <Text
                      className="font-bold text-sm"
                      style={{ color: circleTextColor }}
                    >
                      {config.initial}
                    </Text>
                  </View>

                  {/* Label + USSD */}
                  <View className="flex-1">
                    <Text className="text-white font-bold text-base">{item.label}</Text>
                    <Text className="text-gray-500 text-sm mt-0.5">
                      {state.visible ? item.ussd_template : maskUSSD(item.ussd_template)}
                    </Text>
                  </View>

                  {/* Eye toggle */}
                  <Pressable
                    className="p-2 active:opacity-60"
                    onPress={() => toggleVisible(item.id)}
                  >
                    <Ionicons
                      name={state.visible ? 'eye-off' : 'eye'}
                      size={20}
                      color="#888780"
                    />
                  </Pressable>

                  {/* Favourite button */}
                  <Pressable
                    className="p-2 active:opacity-60"
                    onPress={() => {
                      void toggleFavourite(item)
                    }}
                    disabled={state.saving || state.favourited}
                  >
                    {state.saving ? (
                      <ActivityIndicator size="small" color="#E94560" />
                    ) : (
                      <Ionicons
                        name={state.favourited ? 'heart' : 'heart-outline'}
                        size={22}
                        color={state.favourited ? '#E94560' : '#888780'}
                      />
                    )}
                  </Pressable>
                </View>
              </View>
            )
          }}
        />
      )}

      {/* Bottom buttons */}
      <View
        className="px-6 pt-2"
        style={{ paddingBottom: Math.max(insets.bottom, 24) }}
      >
        <Pressable
          className={`py-5 rounded-2xl items-center mb-3 ${
            hasFavourited ? 'bg-black active:opacity-80' : 'bg-gray-800'
          }`}
          disabled={!hasFavourited}
          onPress={() => router.replace('/(app)/home')}
        >
          <Text
            className={`font-bold text-lg ${hasFavourited ? 'text-white' : 'text-gray-500'}`}
          >
            Done — Go to my favourites
          </Text>
        </Pressable>

        <Pressable
          className="py-3 items-center active:opacity-60"
          onPress={() => router.replace('/(app)/home')}
        >
          <Text className="text-gray-500 text-base">Skip for now</Text>
        </Pressable>
      </View>
    </View>
  )
}
