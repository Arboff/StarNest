import * as crypto from 'crypto'

const SIGNING_SECRET = process.env.VIDEO_SIGNING_SECRET || 'default-secret-change-in-production'
const EXPIRY_SECONDS = parseInt(process.env.VIDEO_URL_EXPIRY_SECONDS || '3600')

export function signVideoUrl(path: string): string {
  const expires = Math.floor(Date.now() / 1000) + EXPIRY_SECONDS
  const message = `${path}:${expires}`
  
  // Use MD5 for compatibility with simplified Nginx Lua script
  // In production, implement proper HMAC-SHA256 on both sides
  const hash = crypto.createHash('md5')
  hash.update(SIGNING_SECRET + message)
  const signature = hash.digest('hex')
  
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}sig=${signature}&exp=${expires}`
}

export function verifyVideoSignature(
  path: string,
  signature: string,
  expires: string
): boolean {
  const expiresNum = parseInt(expires)
  const currentTime = Math.floor(Date.now() / 1000)
  
  if (expiresNum < currentTime) {
    return false
  }
  
  const message = `${path}:${expires}`
  // Use MD5 for compatibility with simplified Nginx Lua script
  const hash = crypto.createHash('md5')
  hash.update(SIGNING_SECRET + message)
  const expectedSignature = hash.digest('hex')
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )
}

