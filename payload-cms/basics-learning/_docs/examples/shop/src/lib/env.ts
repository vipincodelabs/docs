// Fail early with a clear message instead of failing later in a strange place.
export const requireEnv = (name: string): string => {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable: ${name}`)
  return value
}

export const appUrl = () => (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '')
