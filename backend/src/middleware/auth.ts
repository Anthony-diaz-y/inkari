import { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken"
import User from "../models/auth/User"

declare global {
  namespace Express {
    interface Request {
      user?: User
    }
  }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const bearer = req.headers.authorization

  if (!bearer) {
    const error = new Error('No Autorizado')
    res.status(401).json({ error: error.message })
    return
  }

  const [, token] = bearer.split(' ')

  if (!token) {
    const error = new Error('No Autorizado')
    res.status(401).json({ error: error.message })
    return
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (typeof decoded === 'object' && decoded.id) {
      req.user = await User.findByPk(decoded.id, {
        attributes: ['id', 'name', 'email', 'role', 'status'] // Agregamos role y status
      })
      
      // Verificar que el usuario existe
      if (!req.user) {
        res.status(401).json({ error: 'Token no válido' })
        return
      }
      
      // Verificar el estado del usuario
      if (req.user.status === 'banned') {
        res.status(403).json({ error: 'Tu cuenta ha sido suspendida. Contacta con soporte.' })
        return
      }
      
      if (req.user.status === 'inactive') {
        res.status(403).json({ error: 'Tu cuenta está inactiva. Contacta con soporte.' })
        return
      }
      
      next()
    }
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor' })
  }
}