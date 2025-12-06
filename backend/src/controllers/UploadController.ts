import { Request, Response } from 'express'
import { uploadImage, deleteImage, extractPublicId } from '../utils/upload'

export class UploadController {
  
  static uploadProductImage = async (req: Request, res: Response) => {
    try {
      // Verificar si hay archivo
      if (!req.file) {
        res.status(400).json({ error: 'No se proporcionó ninguna imagen' })
        return
      }

      // Subir a Cloudinary
      const result = await uploadImage(req.file, 'inkari/products')
      
      res.json({
        message: 'Imagen subida correctamente',
        url: result.url,
        publicId: result.publicId
      })
    } catch (error: any) {
      console.error('Error al subir imagen:', error)
      
      // Manejo de errores específicos de Multer
      if (error.message?.includes('Tipo de archivo no permitido')) {
        res.status(400).json({ error: error.message })
        return
      }
      
      if (error.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'El archivo es demasiado grande. Máximo 5MB' })
        return
      }
      
      res.status(500).json({ error: 'Error al subir la imagen' })
    }
  }

  static uploadCategoryImage = async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No se proporcionó ninguna imagen' })
        return
      }

      const result = await uploadImage(req.file, 'inkari/categories')
      
      res.json({
        message: 'Imagen subida correctamente',
        url: result.url,
        publicId: result.publicId
      })
    } catch (error: any) {
      console.error('Error al subir imagen:', error)
      
      if (error.message?.includes('Tipo de archivo no permitido')) {
        res.status(400).json({ error: error.message })
        return
      }
      
      if (error.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'El archivo es demasiado grande. Máximo 5MB' })
        return
      }
      
      res.status(500).json({ error: 'Error al subir la imagen' })
    }
  }

  static deleteImage = async (req: Request, res: Response) => {
    try {
      const { publicId } = req.params
      
      if (!publicId) {
        res.status(400).json({ error: 'Public ID es requerido' })
        return
      }

      const decodedPublicId = decodeURIComponent(publicId)
      await deleteImage(decodedPublicId)
      
      res.json({ message: 'Imagen eliminada correctamente' })
    } catch (error) {
      console.error('Error al eliminar imagen:', error)
      res.status(500).json({ error: 'Error al eliminar la imagen' })
    }
  }

  static deleteImageByUrl = async (req: Request, res: Response) => {
    try {
      const { url } = req.body
      
      if (!url) {
        res.status(400).json({ error: 'URL es requerida' })
        return
      }

      const publicId = extractPublicId(url)
      
      if (!publicId) {
        res.status(400).json({ error: 'No se pudo extraer el public_id de la URL' })
        return
      }

      await deleteImage(publicId)
      
      res.json({ message: 'Imagen eliminada correctamente' })
    } catch (error) {
      console.error('Error al eliminar imagen:', error)
      res.status(500).json({ error: 'Error al eliminar la imagen' })
    }
  }
}