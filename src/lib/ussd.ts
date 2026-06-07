import { Linking } from 'react-native'

export function dialUSSD(code: string): void {
  Linking.openURL(`tel:${code}`)
}

export function validateUSSD(code: string): boolean {
  return code.startsWith('*') && code.endsWith('#')
}

export function maskUSSD(code: string): string {
  return '•'.repeat(code.length)
}
