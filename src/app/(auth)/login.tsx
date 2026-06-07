import { useState } from 'react'
import {
  TextInput as RNTextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native'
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

export default function LoginScreen() {
  const insets = useSafeAreaInsets()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [generalError, setGeneralError] = useState('')

  const canSubmit = email.trim().length > 0 && password.length >= 6

  const handleSignIn = async () => {
    setEmailError('')
    setPasswordError('')
    setGeneralError('')
    setIsLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setIsLoading(false)
    if (error) {
      const msg = error.message.toLowerCase()
      if (msg.includes('email') || msg.includes('invalid login')) {
        setEmailError(error.message)
      } else if (msg.includes('password')) {
        setPasswordError(error.message)
      } else {
        setGeneralError(error.message)
      }
      return
    }
    router.replace('/(app)/home')
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-primary"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}
      >
        <Text className="text-3xl font-bold text-white mb-1 leading-tight mt-4">
          Welcome back
        </Text>
        <Text className="text-base text-gray-500 mb-8">
          Sign in to your account
        </Text>

        {/* General error banner */}
        {generalError ? (
          <View className="bg-error/10 border border-error/30 rounded-2xl p-4 mb-5">
            <Text className="text-error text-sm">{generalError}</Text>
          </View>
        ) : null}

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
              if (generalError) setGeneralError('')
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
        <View className="mb-2">
          <View>
            <RNTextInput
              style={{ ...INPUT_STYLE, paddingRight: 52 }}
              placeholder="Password"
              placeholderTextColor="#888780"
              value={password}
              onChangeText={(t) => {
                setPassword(t)
                if (passwordError) setPasswordError('')
                if (generalError) setGeneralError('')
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

        {/* Forgot password */}
        <Pressable
          className="self-end py-2 mb-6 active:opacity-70"
          onPress={() => router.push('/(auth)/forgot-password')}
        >
          <Text className="text-accent text-sm font-medium">
            Forgot password?
          </Text>
        </Pressable>

        {/* Sign in button */}
        <Pressable
          className={`py-5 rounded-2xl items-center ${
            canSubmit && !isLoading ? 'bg-accent active:opacity-80' : 'bg-gray-800'
          }`}
          disabled={!canSubmit || isLoading}
          onPress={() => { void handleSignIn() }}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text
              className={`font-bold text-lg ${
                canSubmit ? 'text-white' : 'text-gray-500'
              }`}
            >
              Sign In
            </Text>
          )}
        </Pressable>

        {/* Sign up link */}
        <Pressable
          className="items-center py-5 active:opacity-70"
          onPress={() => router.push('/(auth)/welcome')}
        >
          <Text className="text-gray-500 text-base">
            Don&apos;t have an account?{' '}
            <Text className="text-accent font-semibold">Sign up</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
