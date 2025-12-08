import { Request, Response, NextFunction } from 'express'
import multer from 'multer'

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Errores de Multer
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ 
        error: 'El archivo es demasiado grande. Máximo 5MB' 
      })
      return
    }
    res.status(400).json({ 
      error: `Error al subir archivo: ${err.message}` 
    })
    return
  }

  // Otros errores
  if (err) {
    console.error('Error:', err)
    res.status(err.status || 500).json({ 
      error: err.message || 'Error interno del servidor' 
    })
    return
  }

  next()
}