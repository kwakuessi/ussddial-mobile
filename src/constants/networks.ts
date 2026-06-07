import { colors } from './theme'
import type { Network } from '../types'

type NetworkConfig = {
  name: Network
  color: string
  initial: string
}

export const networkConfig: Record<Network, NetworkConfig> = {
  MTN: { name: 'MTN', color: colors.mtn, initial: 'M' },
  Telecel: { name: 'Telecel', color: colors.telecel, initial: 'T' },
  AirtelTigo: { name: 'AirtelTigo', color: colors.airtel, initial: 'A' },
  Vodafone: { name: 'Vodafone', color: colors.vodafone, initial: 'V' },
  Glo: { name: 'Glo', color: colors.glo, initial: 'G' },
  Etisalat: { name: 'Etisalat', color: colors.etisalat, initial: 'E' },
  Other: { name: 'Other', color: colors.gray500, initial: 'O' },
}
