export function printJson(data: unknown): void {
  if (data === null || data === undefined) {
    console.log('OK')
    return
  }

  console.log(JSON.stringify(data, null, 2))
}
