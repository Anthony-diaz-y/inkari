import { NextFunction, Request, Response } from "express"

// Middleware para verificar que el usuario sea Admin
export const authorizeAdmin = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    res.status(401).json({ error: 'No autorizado' })
    return
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de administrador' })
    return
  }

  next()
}

// Middleware para verificar Admin o Encargado
export const authorizeAdminOrManager = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    res.status(401).json({ error: 'No autorizado' })
    return
  }

  if (req.user.role !== 'admin' && req.user.role !== 'encargado') {
    res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de administrador o encargado' })
    return
  }

  next()
}

// Middleware para verificar que el usuario esté activo
export const checkUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    res.status(401).json({ error: 'No autorizado' })
    return
  }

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