import { Router } from 'express'
import { body, param } from 'express-validator'
import { authorizeAdminOrManager } from '../../middleware/admin'
import { handleInputErrors } from '../../middleware/validation'
import { CategoryController } from '../../controllers/CategoryController'

const router = Router()

router.use(authorizeAdminOrManager)

// GET /api/admin/categories
router.get('/', CategoryController.getAllCategories)

// POST /api/admin/categories
router.post(
  '/',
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
    .isURL().withMessage('La imagen debe ser una URL válida'),
  handleInputErrors,
  CategoryController.createCategory
)

// PUT /api/admin/categories/:id
router.put(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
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
