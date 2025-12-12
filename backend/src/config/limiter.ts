import { rateLimit } from 'express-rate-limit'

export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 100,               // 100 peticiones por ventana
  message: { "error": "Has alcanzado el limite de peticiones" }
})