import { useAuthStore } from '../store/auth'

export function useAuth() {
  const { user, session, isLoading, setUser, setSession, clearAuth } =
    useAuthStore()
  return { user, session, isLoading, setUser, setSession, clearAuth }
}
