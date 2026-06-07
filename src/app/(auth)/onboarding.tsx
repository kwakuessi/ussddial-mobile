import { useState, useEffect } from 'react'
import {
  FlatList,
  ActivityIndicator,
  ListRenderItemInfo,
  TextInput as RNTextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { View, Text, Pressable } from '@/tw'
import { supabase } from '@/lib/supabase'
import { useOnboardingStore } from '@/store/onboarding'
import { networkConfig } from '@/constants/networks'
import type { Country, Network } from '@/types'

const TOTAL_STEPS = 5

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
  // exact match first (case-insensitive)
  const exact = (VALID_NETWORKS as readonly string[]).find(
    (n) => n.toLowerCase() === trimmed.toLowerCase(),
  )
  if (exact) return exact as Network
  // partial match for names like "MTN Ghana", "Airtel Tigo"
  const lower = trimmed.toLowerCase()
  if (lower.includes('mtn')) return 'MTN'
  if (lower.includes('telecel')) return 'Telecel'
  if (lower.includes('airtel') || lower.includes('tigo')) return 'AirtelTigo'
  if (lower.includes('vodafone')) return 'Vodafone'
  if (lower.includes('glo')) return 'Glo'
  if (lower.includes('etisalat')) return 'Etisalat'
  return 'Other'
}

function circleTextColor(name: Network): string {
  return name === 'MTN' ? '#1A1A2E' : '#FFFFFF'
}

type DbCountry = {
  id: string
  code: string
  name: string
  flag: string
  dial_code: string
}

type DbNetwork = {
  id: string
  name: string
  country_code: string
}

const BEFORE_ROWS = ['Open phone', 'Type *170#', 'Navigate menus']
const AFTER_ROWS = ['Open app', 'Tap Dial', 'Done instantly']

const INPUT_STYLE = {
  backgroundColor: '#16213E',
  borderRadius: 16,
  paddingHorizontal: 16,
  paddingVertical: 14,
  color: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#2C2C2A',
  fontSize: 16,
} as const

export default function OnboardingScreen() {
  const { step, setStep, country, setCountry, selectedNetworkNames, toggleNetworkName } =
    useOnboardingStore()
  const insets = useSafeAreaInsets()

  const [countries, setCountries] = useState<DbCountry[]>([])
  const [dbNetworks, setDbNetworks] = useState<DbNetwork[]>([])
  const [search, setSearch] = useState('')
  const [countriesLoading, setCountriesLoading] = useState(false)
  const [networksLoading, setNetworksLoading] = useState(false)

  // step 5 — registration
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [signUpLoading, setSignUpLoading] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const canContinue: boolean = (() => {
    if (step === 1) return country !== null
    if (step === 2) return selectedNetworkNames.length > 0
    if (step === 3) return true
    if (step === 4) return true
    if (step === 5) return email.trim().length > 0 && password.length >= 6
    return false
  })()

  useEffect(() => {
    let cancelled = false
    setCountriesLoading(true)
    supabase
      .from('countries')
      .select('*')
      .order('name', { ascending: true })
      .then(({ data }) => {
        if (cancelled) return
        if (data) setCountries(data as DbCountry[])
        setCountriesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!country) return
    let cancelled = false
    setNetworksLoading(true)
    supabase
      .from('networks')
      .select('*')
      .eq('country_code', country.code)
      .then(({ data }) => {
        if (cancelled) return
        if (data) setDbNetworks(data as DbNetwork[])
        setNetworksLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [country?.code])

  const handleContinue = async () => {
    if (step === 5) {
      setEmailError('')
      setPasswordError('')
      setSignUpLoading(true)
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })
      setSignUpLoading(false)
      if (error) {
        if (error.message.toLowerCase().includes('password')) {
          setPasswordError(error.message)
        } else {
          setEmailError(error.message)
        }
        return
      }
      router.push('/(auth)/loading')
      return
    }
    if (step < TOTAL_STEPS) {
      setStep(step + 1)
    }
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  const filteredCountries = search.trim()
    ? countries.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.code.toLowerCase().includes(search.toLowerCase()),
      )
    : countries

  const progressWidth = `${Math.round((step / TOTAL_STEPS) * 100)}%` as `${number}%`

  return (
    <View
      className="flex-1 bg-primary"
      style={{ paddingTop: insets.top }}
    >
      {/* ── Progress bar ── */}
      <View className="h-1 bg-gray-800 mx-6 mt-3 rounded-full overflow-hidden">
        <View
          className="h-full bg-accent rounded-full"
          style={{ width: progressWidth }}
        />
      </View>

      {/* ── Header ── */}
      <View className="flex-row items-center px-4 pt-2 pb-1 h-12">
        {step > 1 ? (
          <Pressable
            onPress={handleBack}
            className="p-2 -ml-2 active:opacity-60"
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </View>

      {/* ══════════════════════════════════════
          STEP 1 — Country Selection
      ══════════════════════════════════════ */}
      {step === 1 && (
        <View className="flex-1">
          <View className="px-6 pb-4">
            <Text className="text-3xl font-bold text-white mb-2 leading-tight">
              Where are you from?
            </Text>
            <Text className="text-base text-gray-500">
              We will load USSD codes for your country
            </Text>
            <RNTextInput
              style={{
                marginTop: 16,
                backgroundColor: '#16213E',
                borderRadius: 16,
                paddingHorizontal: 16,
                paddingVertical: 12,
                color: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#2C2C2A',
                fontSize: 16,
              }}
              placeholder="Search countries…"
              placeholderTextColor="#888780"
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              autoCapitalize="none"
            />
          </View>

          {countriesLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#E94560" />
            </View>
          ) : (
            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 16 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              extraData={search}
              renderItem={({ item }: ListRenderItemInfo<DbCountry>) => {
                const selected = country?.code === item.code
                return (
                  <Pressable
                    className={`flex-row items-center p-4 rounded-2xl mb-3 border ${
                      selected
                        ? 'border-accent bg-accent/10'
                        : 'border-gray-800 bg-primary-light'
                    } active:opacity-75`}
                    onPress={() => {
                      const mapped: Country = {
                        id: item.id,
                        code: item.code,
                        name: item.name,
                        flag: item.flag,
                        dialCode: item.dial_code,
                        networks: [],
                      }
                      setCountry(mapped)
                    }}
                  >
                    <Text className="text-3xl mr-4">{item.flag}</Text>
                    <Text className="text-white text-base font-medium flex-1">
                      {item.name}
                    </Text>
                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color="#E94560"
                      />
                    )}
                  </Pressable>
                )
              }}
            />
          )}
        </View>
      )}

      {/* ══════════════════════════════════════
          STEP 2 — Network Selection
      ══════════════════════════════════════ */}
      {step === 2 && (
        <View className="flex-1">
          <View className="px-6 pb-4">
            <Text className="text-3xl font-bold text-white mb-2 leading-tight">
              Which network(s) do you use?
            </Text>
            <Text className="text-base text-gray-500">
              Select up to 2 — dual SIM supported
            </Text>
          </View>

          {networksLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#E94560" />
            </View>
          ) : dbNetworks.length === 0 ? (
            <View className="flex-1 items-center justify-center px-6">
              <Text className="text-gray-500 text-base text-center">
                No networks found for {country?.name ?? 'this country'}.
              </Text>
            </View>
          ) : (
            <FlatList
              data={dbNetworks}
              keyExtractor={(item) => item.id}
              extraData={selectedNetworkNames}
              contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 16 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }: ListRenderItemInfo<DbNetwork>) => {
                const displayConfig = networkConfig[toNetwork(item.name)]
                const selected = selectedNetworkNames.includes(item.name)
                const atLimit = selectedNetworkNames.length >= 2 && !selected
                const simSlot = selectedNetworkNames.indexOf(item.name)
                return (
                  <Pressable
                    className={`flex-row items-center p-4 rounded-2xl mb-3 border ${
                      selected
                        ? 'border-accent bg-accent/10'
                        : atLimit
                          ? 'border-gray-800 bg-primary-light opacity-40'
                          : 'border-gray-800 bg-primary-light'
                    } active:opacity-75`}
                    onPress={() => toggleNetworkName(item.name)}
                    disabled={atLimit}
                  >
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center mr-4"
                      style={{ backgroundColor: displayConfig.color }}
                    >
                      <Text
                        className="font-bold text-sm"
                        style={{ color: circleTextColor(toNetwork(item.name)) }}
                      >
                        {displayConfig.initial}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-white text-base font-medium">
                        {item.name}
                      </Text>
                      {selected && simSlot === 0 && (
                        <Text className="text-gray-500 text-xs mt-0.5">SIM 1</Text>
                      )}
                      {selected && simSlot === 1 && (
                        <Text className="text-gray-500 text-xs mt-0.5">SIM 2</Text>
                      )}
                    </View>
                    {selected ? (
                      <Ionicons name="checkmark-circle" size={22} color="#E94560" />
                    ) : (
                      <View className="w-5 h-5 rounded-full border-2 border-gray-700" />
                    )}
                  </Pressable>
                )
              }}
            />
          )}
        </View>
      )}

      {/* ══════════════════════════════════════
          STEP 3 — Interstitial
      ══════════════════════════════════════ */}
      {step === 3 && (
        <View className="flex-1 px-6">
          <Text className="text-3xl font-bold text-white mb-2 leading-tight">
            Stop typing.{'\n'}Start tapping.
          </Text>
          <Text className="text-base text-gray-500 mb-8">
            See the difference USSD Dial makes every day.
          </Text>

          {/* Comparison card */}
          <View className="flex-row rounded-3xl overflow-hidden border border-gray-800">
            {/* Before column */}
            <View className="flex-1 bg-primary-light p-5">
              <Text className="text-gray-500 font-semibold text-xs mb-5 uppercase tracking-widest">
                Before
              </Text>
              {BEFORE_ROWS.map((label) => (
                <View key={label} className="flex-row items-center mb-4">
                  <View className="w-1.5 h-1.5 rounded-full bg-gray-500 mr-3" />
                  <Text className="text-gray-500 text-sm">{label}</Text>
                </View>
              ))}
            </View>

            {/* Divider */}
            <View className="w-px bg-gray-800" />

            {/* With USSD Dial column */}
            <View className="flex-1 bg-accent/10 p-5">
              <Text className="text-accent font-semibold text-xs mb-5 uppercase tracking-widest">
                USSD Dial
              </Text>
              {AFTER_ROWS.map((label) => (
                <View key={label} className="flex-row items-center mb-4">
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color="#E94560"
                  />
                  <Text className="text-white text-sm ml-2">{label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Value prop card */}
          <View className="mt-6 bg-primary-light rounded-2xl p-5 border border-gray-800">
            <Text className="text-white font-bold text-lg mb-1">
              One tap. Any code.
            </Text>
            <Text className="text-gray-500 text-sm leading-5">
              Save your USSD codes once. Dial them forever with a single
              tap — no more typing, no more navigating menus.
            </Text>
          </View>
        </View>
      )}

      {/* ══════════════════════════════════════
          STEP 4 — Social Proof
      ══════════════════════════════════════ */}
      {step === 4 && (
        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 16 }}
        >
          <Text className="text-3xl font-bold text-white mb-2 leading-tight">
            Trusted by users{'\n'}worldwide
          </Text>
          <Text className="text-base text-gray-500 mb-8">
            Join thousands already saving time every day.
          </Text>

          {/* Rating card */}
          <View className="bg-primary-light rounded-2xl p-5 border border-gray-800 mb-4">
            <View className="flex-row items-center mb-2">
              <Text className="text-xl">⭐⭐⭐⭐⭐</Text>
              <Text className="text-white font-bold text-xl ml-3">4.8</Text>
            </View>
            <Text className="text-gray-500 text-sm">
              50,000+ users already saving time
            </Text>
          </View>

          {/* Testimonial card */}
          <View className="bg-primary-light rounded-2xl p-5 border border-gray-800">
            <View className="flex-row items-center mb-3">
              <View className="w-11 h-11 rounded-full bg-accent items-center justify-center mr-3">
                <Text className="text-white font-bold text-base">K</Text>
              </View>
              <View>
                <Text className="text-white font-semibold text-sm">
                  Kwame, Ghana
                </Text>
                <Text className="text-xs mt-0.5">⭐⭐⭐⭐⭐</Text>
              </View>
            </View>
            <Text className="text-gray-400 text-sm leading-5">
              "No more typing *170# every time.{'\n'}I just tap and it opens!"
            </Text>
          </View>
        </ScrollView>
      )}

      {/* ══════════════════════════════════════
          STEP 5 — Registration
      ══════════════════════════════════════ */}
      {step === 5 && (
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            className="flex-1 px-6"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 16 }}
          >
            <Text className="text-3xl font-bold text-white mb-1 leading-tight">
              Create your account
            </Text>
            <Text className="text-base text-gray-500 mb-8">
              Free forever. No credit card needed.
            </Text>

            {/* Email */}
            <View className="mb-4">
              <RNTextInput
                style={INPUT_STYLE}
                placeholder="Email address"
                placeholderTextColor="#888780"
                value={email}
                onChangeText={(t) => {
                  setEmail(t)
                  if (emailError) setEmailError('')
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
              {emailError ? (
                <Text className="text-error text-sm mt-1.5">{emailError}</Text>
              ) : null}
            </View>

            {/* Password */}
            <View className="mb-6">
              <View>
                <RNTextInput
                  style={{ ...INPUT_STYLE, paddingRight: 52 }}
                  placeholder="Password"
                  placeholderTextColor="#888780"
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t)
                    if (passwordError) setPasswordError('')
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Pressable
                  style={{
                    position: 'absolute',
                    right: 16,
                    top: 0,
                    bottom: 0,
                    justifyContent: 'center',
                  }}
                  onPress={() => setShowPassword((v) => !v)}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={20}
                    color="#888780"
                  />
                </Pressable>
              </View>
              {passwordError ? (
                <Text className="text-error text-sm mt-1.5">{passwordError}</Text>
              ) : null}
            </View>

            {/* Terms */}
            <Text className="text-gray-500 text-xs text-center leading-5">
              By continuing you agree to our{'\n'}
              <Text className="text-accent">Terms</Text>
              {' '}and{' '}
              <Text className="text-accent">Privacy Policy</Text>
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* ── Continue button ── */}
      <View
        className="px-6 pt-4"
        style={{ paddingBottom: Math.max(insets.bottom, 24) }}
      >
        <Pressable
          className={`py-5 rounded-2xl items-center ${
            canContinue && !signUpLoading ? 'bg-black active:opacity-80' : 'bg-gray-800'
          }`}
          disabled={!canContinue || signUpLoading}
          onPress={() => { void handleContinue() }}
        >
          {signUpLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text
              className={`font-bold text-lg ${
                canContinue ? 'text-white' : 'text-gray-500'
              }`}
            >
              Continue
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  )
}
