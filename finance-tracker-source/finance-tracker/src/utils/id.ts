export function makeId(prefix?: string) {
  const raw = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
  return prefix ? `${prefix}_${raw}` : raw
}

