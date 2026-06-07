import '../global.css'
import { useEffect } from 'react'
import { Linking } from 'react-native'
import { Stack, router } from 'expo-router'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/auth'

export default function RootLayout() {
  const { setUser, setSession } = useAuthStore()

  useEffect(() => {
    // Initial redirect on app open
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session) {
        router.replace('/(app)/home')
      } else {
        router.replace('/(auth)/welcome')
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (event === 'SIGNED_OUT') {
        router.replace('/(auth)/welcome')
      } else if (event === 'PASSWORD_RECOVERY') {
        router.replace('/(auth)/reset-password')
      }
      // SIGNED_IN is handled by individual screens (login, onboarding step 5)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Parse password-reset deep links and hand the token to Supabase.
  // The reset email redirects to ussddialmobile://reset-password#access_token=...&type=recovery
  useEffect(() => {
    const handleUrl = ({ url }: { url: string }) => {
      if (!url.includes('reset-password')) return
      const hash = url.split('#')[1] ?? ''
      const params = new URLSearchParams(hash)
      const access_token = params.get('access_token')
      const refresh_token = params.get('refresh_token')
      const type = params.get('type')
      if (type === 'recovery' && access_token && refresh_token) {
        void supabase.auth.setSession({ access_token, refresh_token })
        // onAuthStateChange fires PASSWORD_RECOVERY → navigates to reset-password
      }
    }

    Linking.getInitialURL().then((url) => {
      if (url) handleUrl({ url })
    })

    const sub = Linking.addEventListener('url', handleUrl)
    return () => sub.remove()
  }, [])

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  )
}
