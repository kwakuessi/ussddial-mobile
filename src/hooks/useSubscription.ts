import { useUserStore } from '../store/user'
import { shouldShowAds } from '../lib/admob'

export function useSubscription() {
  const { profile } = useUserStore()
  const plan = profile?.plan ?? 'free'
  return {
    plan,
    isPaid: plan === 'paid',
    showAds: shouldShowAds(plan),
  }
}
