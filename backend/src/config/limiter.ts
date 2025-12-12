import { rateLimit } from 'express-rate-limit'

export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  message: { "error": "Has alcanzado el limite de peticiones" }
})