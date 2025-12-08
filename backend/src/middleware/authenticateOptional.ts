import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { User } from "../models" // Asegúrate de importar User desde tu index de modelos

export const authenticateOptional = async (req: Request, res: Response, next: NextFunction) => {
  const bearer = req.headers.authorization

  // Si no hay token, dejamos pasar (req.user será undefined)
  if (!bearer) {
    //el next es para que continue con la siguiente funcion middleware
    return next()
  }
  // Extraer el token del encabezado "Bearer <token>"
  const [, token] = bearer.split(' ')
  //si el token no existe, continua como invitado
  if (!token) {
    return next()
  }

  try {
    // Verificar y decodificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: number }
    
    if (decoded.id) {
        // Buscar el usuario en la base de datos
      const user = await User.findByPk(decoded.id, {
        // Seleccionar solo los campos necesarios
        attributes: ['id', 'name', 'email', 'role', 'status']
      })
      
      // Si el usuario existe y está activo, lo inyectamos en la request
      if (user && user.status !== 'banned' && user.status !== 'inactive') {
        req.user = user
      }
    }
    next()
  } catch (error) {
    // Si el token expiró o es inválido, lo ignoramos y tratamos como invitado
    // No devolvemos error 401 aquí para no bloquear la compra
    next()
  }
}