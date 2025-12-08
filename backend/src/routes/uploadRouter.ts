import { Router, Request, Response, NextFunction } from 'express'
import { authenticate } from '../middleware/auth'
import { authorizeAdminOrManager } from '../middleware/admin'
import { upload } from '../middleware/upload'
import { UploadController } from '../controllers/UploadController'

const router = Router()

// Todas las rutas requieren autenticación y ser admin/manager
router.use(authenticate)
router.use(authorizeAdminOrManager)

/**
 * POST /api/upload/product
 * Sube una imagen de producto
 */
router.post(
  '/product',
  (req: Request, res: Response, next: NextFunction) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ 
          error: err.message || 'Error al subir archivo' 
        })
      }
      next()
    })
  },
  UploadController.uploadProductImage
)

/**
 * POST /api/upload/category
 * Sube una imagen de categoría
 */
router.post(
  '/category',
  (req: Request, res: Response, next: NextFunction) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ 
          error: err.message || 'Error al subir archivo' 
        })
      }
      next()
    })
  },
  UploadController.uploadCategoryImage
)

/**
 * DELETE /api/upload/:publicId
 */
router.delete('/:publicId', UploadController.deleteImage)

/**
 * POST /api/upload/delete-by-url
 */
router.post('/delete-by-url', UploadController.deleteImageByUrl)

export default router