import { create } from 'zustand'
import type { Country } from '../types'

type OnboardingState = {
  country: Country | null
  selectedNetworkNames: string[]
  step: number
  setStep: (step: number) => void
  setCountry: (country: Country) => void
  toggleNetworkName: (name: string) => void
  reset: () => void
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  country: null,
  selectedNetworkNames: [],
  step: 1,
  setStep: (step) => set({ step }),
  setCountry: (country) => set({ country, selectedNetworkNames: [] }),
  toggleNetworkName: (name) =>
    set((state) => {
      const already = state.selectedNetworkNames.includes(name)
      if (already) {
        return { selectedNetworkNames: state.selectedNetworkNames.filter((n) => n !== name) }
      }
      if (state.selectedNetworkNames.length >= 2) return state
      return { selectedNetworkNames: [...state.selectedNetworkNames, name] }
    }),
  reset: () => set({ country: null, selectedNetworkNames: [], step: 1 }),
}))
