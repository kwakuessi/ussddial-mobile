import { create } from 'zustand'
import type { USSDCode } from '../types'

type USSDStore = {
  savedCodes: USSDCode[]
  favourites: USSDCode[]
  isLoading: boolean
  setSavedCodes: (codes: USSDCode[]) => void
  setFavourites: (favourites: USSDCode[]) => void
  toggleFavourite: (id: string) => void
  addCode: (code: USSDCode) => void
  removeCode: (id: string) => void
}

export const useUSSDStore = create<USSDStore>((set) => ({
  savedCodes: [],
  favourites: [],
  isLoading: false,
  setSavedCodes: (savedCodes) => set({ savedCodes }),
  setFavourites: (favourites) => set({ favourites }),
  toggleFavourite: (id) =>
    set((state) => {
      const updated = state.savedCodes.map((code) =>
        code.id === id ? { ...code, is_favourite: !code.is_favourite } : code
      )
      return {
        savedCodes: updated,
        favourites: updated.filter((c) => c.is_favourite),
      }
    }),
  addCode: (code) =>
    set((state) => ({ savedCodes: [...state.savedCodes, code] })),
  removeCode: (id) =>
    set((state) => ({
      savedCodes: state.savedCodes.filter((c) => c.id !== id),
      favourites: state.favourites.filter((c) => c.id !== id),
    })),
}))
