// Token helper utilities — centralizes cookie management and refresh token storage.
// All login flows (email, Google, invite) use these helpers for consistent behavior.

import { signAccessToken, signRefreshToken } from './jwt.js'
import { redis } from '../config/redis.js'
import { IS_PRODUCTION } from '../config/env.js'

// Cookie configuration constants
const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000          // 15 minutes
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000 // 7 days
const REFRESH_TOKEN_REDIS_TTL = 7 * 24 * 60 * 60       // 7 days in seconds

// Common cookie options — httpOnly prevents XSS, secure prevents MITM in production.
// Default 'lax' works with Vercel's same-origin /api rewrite proxy; set COOKIE_SAME_SITE=none for direct cross-origin.
const SAME_SITE = process.env.COOKIE_SAME_SITE || 'lax';

export const getCookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: IS_PRODUCTION || SAME_SITE === 'none',
  sameSite: SAME_SITE,
  path: '/',
  ...(maxAge !== undefined ? { maxAge } : {})
})


export const setAuthCookies = async (res, user) => {
  const payload = { id: user.id, role: user.role }

  const accessToken = signAccessToken(payload)
  const refreshToken = signRefreshToken(payload)
  // Store refresh token in Redis with user ID as key for easy invalidation
  await redis.set(
    `refresh:${user.id}`,
    refreshToken,
    'EX',
    REFRESH_TOKEN_REDIS_TTL
  )

  res.cookie('accessToken', accessToken, getCookieOptions(ACCESS_TOKEN_MAX_AGE))
  res.cookie('refreshToken', refreshToken, getCookieOptions(REFRESH_TOKEN_MAX_AGE))

  return { accessToken, refreshToken }
}

export const clearAuthCookies = async (res, userId) => {
  // Remove refresh token from Redis — prevents reuse even if cookie is retained
  if (userId) {
    await redis.del(`refresh:${userId}`)
  }

  const clearOpts = { ...getCookieOptions(), expires: new Date(0) }
  res.cookie('accessToken', '', clearOpts)
  res.cookie('refreshToken', '', clearOpts)
}
