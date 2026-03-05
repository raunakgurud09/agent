export function parsePositiveInt(input: string, name: string): number {
  const value = Number(input)
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`)
  }

  return value
}
