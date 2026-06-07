import { useState } from 'react'
import { TextInput as RNTextInput, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { View, Text, Pressable } from '@/tw'
import { supabase } from '@/lib/supabase'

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

export default function ResetPasswordScreen() {
  const insets = useSafeAreaInsets()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const passwordsMatch = password === confirm
  const canSubmit = password.length >= 6 && passwordsMatch && !isLoading

  const handleReset = async () => {
    setError('')
    setIsLoading(true)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setIsLoading(false)
    if (updateError) {
      setError(updateError.message)
      return
    }
    setDone(true)
    // Sign out so the user logs in fresh with the new password
    await supabase.auth.signOut()
    // onAuthStateChange fires SIGNED_OUT → _layout redirects to welcome,
    // but we want to land on login. Replace after a brief beat so the
    // SIGNED_OUT handler fires first and the stack is clean.
    setTimeout(() => {
      router.replace('/(auth)/login')
    }, 100)
  }

  return (
    <View
      className="flex-1 bg-primary"
      style={{
        paddingTop: insets.top,
        paddingBottom: Math.max(insets.bottom, 24),
      }}
    >
      {/* Header — no back button; user arrived via deep link */}
      <View className="h-14" />

      <View className="flex-1 px-6">
        {!done ? (
          <>
            <Text className="text-3xl font-bold text-white mb-2 leading-tight">
              Set new password
            </Text>
            <Text className="text-base text-gray-500 mb-8">
              Must be at least 6 characters.
            </Text>

            {/* New password */}
            <View className="mb-4">
              <View>
                <RNTextInput
                  style={{ ...INPUT_STYLE, paddingRight: 52 }}
                  placeholder="New password"
                  placeholderTextColor="#888780"
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t)
                    if (error) setError('')
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoFocus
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
            </View>

            {/* Confirm password */}
            <View className="mb-2">
              <View>
                <RNTextInput
                  style={{ ...INPUT_STYLE, paddingRight: 52 }}
                  placeholder="Confirm new password"
                  placeholderTextColor="#888780"
                  value={confirm}
                  onChangeText={(t) => {
                    setConfirm(t)
                    if (error) setError('')
                  }}
                  secureTextEntry={!showConfirm}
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
                  onPress={() => setShowConfirm((v) => !v)}
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off' : 'eye'}
                    size={20}
                    color="#888780"
                  />
                </Pressable>
              </View>
              {confirm.length > 0 && !passwordsMatch ? (
                <Text className="text-error text-sm mt-1.5">
                  Passwords do not match
                </Text>
              ) : null}
              {error ? (
                <Text className="text-error text-sm mt-1.5">{error}</Text>
              ) : null}
            </View>

            {/* Strength hint row */}
            {password.length > 0 && password.length < 6 ? (
              <Text className="text-warning text-sm mb-6">
                Password must be at least 6 characters
              </Text>
            ) : (
              <View className="mb-6" />
            )}

            <Pressable
              className={`py-5 rounded-2xl items-center ${
                canSubmit ? 'bg-accent active:opacity-80' : 'bg-gray-800'
              }`}
              disabled={!canSubmit}
              onPress={() => { void handleReset() }}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text
                  className={`font-bold text-lg ${
                    canSubmit ? 'text-white' : 'text-gray-500'
                  }`}
                >
                  Update Password
                </Text>
              )}
            </Pressable>
          </>
        ) : (
          /* ── Success state ── */
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 rounded-full bg-success/20 items-center justify-center mb-6">
              <Ionicons name="checkmark-circle-outline" size={44} color="#22C55E" />
            </View>
            <Text className="text-2xl font-bold text-white text-center mb-3">
              Password updated
            </Text>
            <Text className="text-base text-gray-500 text-center leading-6">
              Sign in with your new password.
            </Text>
          </View>
        )}
      </View>
    </View>
  )
}
