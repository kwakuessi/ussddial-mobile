import { useState } from 'react'
import { TextInput as RNTextInput, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { View, Text, Pressable } from '@/tw'
import { supabase } from '@/lib/supabase'

// Must be added to Supabase Dashboard → Auth → URL Configuration → Redirect URLs
const RESET_REDIRECT = 'ussddialmobile://reset-password'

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

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets()

  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const canSubmit = email.trim().length > 0 && !isLoading

  const handleSend = async () => {
    setError('')
    setIsLoading(true)
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: RESET_REDIRECT },
    )
    setIsLoading(false)
    if (resetError) {
      setError(resetError.message)
      return
    }
    setSent(true)
  }

  return (
    <View
      className="flex-1 bg-primary"
      style={{
        paddingTop: insets.top,
        paddingBottom: Math.max(insets.bottom, 24),
      }}
    >
      {/* Header */}
      <View className="flex-row items-center px-4 pt-2 pb-1 h-12">
        <Pressable
          onPress={() => router.back()}
          className="p-2 -ml-2 active:opacity-60"
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      <View className="flex-1 px-6">
        {!sent ? (
          <>
            <Text className="text-3xl font-bold text-white mb-2 leading-tight mt-4">
              Reset your password
            </Text>
            <Text className="text-base text-gray-500 mb-8">
              Enter your email and we&apos;ll send you a reset link.
            </Text>

            <View className="mb-6">
              <RNTextInput
                style={INPUT_STYLE}
                placeholder="Email address"
                placeholderTextColor="#888780"
                value={email}
                onChangeText={(t) => {
                  setEmail(t)
                  if (error) setError('')
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
              />
              {error ? (
                <Text className="text-error text-sm mt-1.5">{error}</Text>
              ) : null}
            </View>

            <Pressable
              className={`py-5 rounded-2xl items-center ${
                canSubmit ? 'bg-accent active:opacity-80' : 'bg-gray-800'
              }`}
              disabled={!canSubmit}
              onPress={() => { void handleSend() }}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text
                  className={`font-bold text-lg ${
                    canSubmit ? 'text-white' : 'text-gray-500'
                  }`}
                >
                  Send Reset Link
                </Text>
              )}
            </Pressable>
          </>
        ) : (
          /* ── Success state ── */
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 rounded-full bg-success/20 items-center justify-center mb-6">
              <Ionicons name="mail-outline" size={40} color="#22C55E" />
            </View>

            <Text className="text-2xl font-bold text-white text-center mb-3">
              Check your email
            </Text>
            <Text className="text-base text-gray-500 text-center leading-6 mb-10">
              We sent a reset link to{'\n'}
              <Text className="text-white font-medium">{email.trim()}</Text>
            </Text>

            <Pressable
              className="py-5 px-10 rounded-2xl items-center bg-primary-light border border-gray-800 active:opacity-80"
              onPress={() => router.back()}
            >
              <Text className="text-white font-semibold text-base">
                Back to Sign In
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  )
}
