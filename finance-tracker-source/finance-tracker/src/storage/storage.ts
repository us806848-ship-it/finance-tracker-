import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'finance-tracker:v1'

export type PersistedState = {
  version: 1
  data: unknown
}

export async function loadPersistedState<T>(): Promise<T | null> {
  const raw = await AsyncStorage.getItem(KEY)
  if (!raw) return null

  const parsed = JSON.parse(raw) as PersistedState
  if (!parsed || parsed.version !== 1) return null
  return parsed.data as T
}

export async function savePersistedState<T>(data: T) {
  const payload: PersistedState = { version: 1, data }
  await AsyncStorage.setItem(KEY, JSON.stringify(payload))
}

