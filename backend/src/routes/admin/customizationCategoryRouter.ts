import { Router } from 'express'
import { body, param } from 'express-validator'
import { authorizeAdminOrManager } from '../../middleware/admin'
import { handleInputErrors } from '../../middleware/validation'
import { CustomizationController } from '../../controllers/CustomizationController'

const router = Router()

router.use(authorizeAdminOrManager)

// ===== CATEGORÍAS DE PERSONALIZACIÓN =====

// GET /api/admin/customizations
router.get('/', CustomizationController.getAllCustomizationCategories)

// POST /api/admin/customizations
router.post(
  '/',
  body('name').notEmpty().withMessage('El nombre es obligatorio'),
  handleInputErrors,
  CustomizationController.createCustomizationCategory
)

// PUT /api/admin/customizations/:id
router.put(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.updateCustomizationCategory
)

// DELETE /api/admin/customizations/:id
router.delete(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.deleteCustomizationCategory
)

// ===== OPCIONES DE PERSONALIZACIÓN =====

// GET /api/admin/customizations/:categoryId/options
router.get(
  '/:categoryId/options',
  param('categoryId').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.getOptionsByCategory
)

// POST /api/admin/customizations/:categoryId/options
router.post(
  '/:categoryId/options',
  param('categoryId').isInt().withMessage('ID inválido'),
  body('name').notEmpty().withMessage('El nombre es obligatorio'),
  handleInputErrors,
  CustomizationController.createCustomizationOption
)

// PUT /api/admin/customizations/options/:id
router.put(
  '/options/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.updateCustomizationOption
)

// DELETE /api/admin/customizations/options/:id
router.delete(
  '/options/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.deleteCustomizationOption
)

export default router
