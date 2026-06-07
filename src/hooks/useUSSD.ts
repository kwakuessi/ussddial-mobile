import { useUSSDStore } from '../store/ussd'
import { dialUSSD, validateUSSD, maskUSSD } from '../lib/ussd'

export function useUSSD() {
  const store = useUSSDStore()
  return {
    ...store,
    dial: dialUSSD,
    validate: validateUSSD,
    mask: maskUSSD,
  }
}
