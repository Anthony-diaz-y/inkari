import { Router } from 'express'
import { body, param } from 'express-validator'
import { authorizeAdminOrManager } from '../../middleware/admin'
import { handleInputErrors } from '../../middleware/validation'
import { CategoryController } from '../../controllers/CategoryController'
import { upload } from '../../middleware/upload' // 

const router = Router()

// Protegemos todas las rutas de este archivo
router.use(authorizeAdminOrManager)

// GET /api/admin/categories
router.get('/', CategoryController.getAdminCategories) 

// POST /api/admin/categories
router.post(
  '/',
  // 2. AGREGADO: Middleware para procesar el archivo y el body
  // Usamos 'file' porque así lo nombramos en el frontend (formData.append('file', ...))
  upload.single('file'), 
  
  body('name')
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres')
    .trim(),
  body('description')
    .optional()
    .isLength({ max: 500 }).withMessage('La descripción no puede exceder 500 caracteres')
    .trim(),
  body('image')
    .optional()
    // Quitamos la validación estricta de URL aquí o la dejamos opcional, 
    // ya que si subes un archivo, este campo podría venir vacío en el body y llenarse en el controller.
    .isURL().withMessage('La imagen debe ser una URL válida'),
  handleInputErrors,
  CategoryController.createCategory
)

// PUT /api/admin/categories/:id
router.put(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  // 3. AGREGADO: También necesario en el update por si cambian la imagen
  upload.single('file'),
  
  body('name')
    .optional() 
    .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres')
    .trim(),
  body('description')
    .optional()
    .isLength({ max: 500 }).withMessage('La descripción no puede exceder 500 caracteres')
    .trim(),
  body('image')
    .optional()
    .isURL().withMessage('La imagen debe ser una URL válida'),
  handleInputErrors,
  CategoryController.updateCategory
)

// DELETE /api/admin/categories/:id
router.delete(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CategoryController.deleteCategory
)

export default router