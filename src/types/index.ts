export type Network =
  | 'MTN'
  | 'Telecel'
  | 'AirtelTigo'
  | 'Vodafone'
  | 'Glo'
  | 'Etisalat'
  | 'Other'

export type Country = {
  id: string
  code: string
  name: string
  flag: string
  networks: Network[]
  dialCode: string
}

export type USSDCode = {
  id: string
  user_id: string
  label: string
  ussd: string
  network: Network
  country_code: string
  is_private: boolean
  is_favourite: boolean
  icon?: string
  created_at: string
  updated_at: string
}

export type USSDCategory =
  | 'payment'
  | 'airtime'
  | 'data'
  | 'transfer'
  | 'balance'
  | 'loan'
  | 'insurance'
  | 'other'

export type SystemUSSD = {
  id: string
  label: string
  ussd_template: string
  network: Network
  country_code: string
  category: USSDCategory
  icon: string
  is_active: boolean
}

export type UserProfile = {
  id: string
  email: string
  country_code: string
  networks: Network[]
  plan: 'free' | 'paid'
  subscription_code?: string
  created_at: string
}

export type OnboardingState = {
  country: Country | null
  selectedNetworkNames: string[]
  step: number
  setStep: (step: number) => void
  setCountry: (country: Country) => void
  toggleNetworkName: (name: string) => void
  reset: () => void
}
