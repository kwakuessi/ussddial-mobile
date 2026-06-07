import { useEffect } from 'react'
import { Tabs, router } from 'expo-router'
import { Text, type ColorValue } from 'react-native'
import { useAuthStore } from '@/store/auth'
import { colors } from '@/constants/theme'

type TabIconProps = {
  emoji: string
  color: ColorValue
}

function TabIcon({ emoji, color }: TabIconProps) {
  return (
    <Text style={{ fontSize: 20, color }}>{emoji}</Text>
  )
}

export default function AppLayout() {
  const { session } = useAuthStore()

  useEffect(() => {
    if (!session) {
      router.replace('/(auth)/welcome')
    }
  }, [session])

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.gray500,
        tabBarStyle: {
          backgroundColor: colors.primary,
          borderTopColor: colors.primaryLight,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Favourites',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="❤️" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="browse"
        options={{
          title: 'Browse',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="🔍" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="my-codes"
        options={{
          title: 'My Codes',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="📋" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="➕" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="⚙️" color={color} />
          ),
        }}
      />
    </Tabs>
  )
}
