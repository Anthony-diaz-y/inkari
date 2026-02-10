import { Router } from 'express';
import { body, param } from 'express-validator';
import { authorizeAdminOrManager } from '../../middleware/admin';
import { handleInputErrors } from '../../middleware/validation';
import { CustomizationController } from '../../controllers/CustomizationController';

const router = Router();

router.use(authorizeAdminOrManager);

// ===== CATEGORÍAS DE PERSONALIZACIÓN =====

// GET /api/admin/customizations/categories
router.get('/categories', CustomizationController.getAllCustomizationCategories);

// GET /api/admin/customizations/categories/:id
router.get(
  '/categories/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.getCustomizationCategoryById
);

// POST /api/admin/customizations/categories
router.post(
  '/categories',
  body('name')
    .notEmpty()
    .trim()
    .withMessage('El nombre es obligatorio')
    .isLength({ max: 100 })
    .withMessage('El nombre no puede exceder 100 caracteres'),
  body('description')
    .optional()
    .trim(),
  body('selectionType')
    .notEmpty()
    .isIn(['single', 'multiple'])
    .withMessage('Tipo de selección debe ser "single" o "multiple"'),
  body('maxSelections')
    .optional({ nullable: true }) // ✅ Permitir null explícitamente
    .isInt({ min: 1 })
    .withMessage('Máximo de selecciones debe ser al menos 1'),
  body('minSelections')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Mínimo de selecciones no puede ser negativo'),
  body('isRequired')
    .optional()
    .isBoolean()
    .withMessage('isRequired debe ser booleano'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Orden debe ser un número positivo'),
  handleInputErrors,
  CustomizationController.createCustomizationCategory
);

// PUT /api/admin/customizations/categories/:id
router.put(
  '/categories/:id',
  param('id').isInt().withMessage('ID inválido'),
  body('name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('El nombre no puede exceder 100 caracteres'),
  body('description')
    .optional()
    .trim(),
  body('selectionType')
    .optional()
    .isIn(['single', 'multiple'])
    .withMessage('Tipo de selección debe ser "single" o "multiple"'),
  body('maxSelections')
    .optional({ nullable: true }) // ✅ Permitir null explícitamente
    .isInt({ min: 1 })
    .withMessage('Máximo de selecciones debe ser al menos 1'),
  body('minSelections')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Mínimo de selecciones no puede ser negativo'),
  body('isRequired')
    .optional()
    .isBoolean()
    .withMessage('isRequired debe ser booleano'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Orden debe ser un número positivo'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive debe ser booleano'),
  handleInputErrors,
  CustomizationController.updateCustomizationCategory
);

// DELETE /api/admin/customizations/categories/:id
router.delete(
  '/categories/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.deleteCustomizationCategory
);

// PATCH /api/admin/customizations/categories/:id/toggle-status
router.patch(
  '/categories/:id/toggle-status',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.toggleCustomizationCategoryStatus
);

// ===== OPCIONES DE PERSONALIZACIÓN =====

// GET /api/admin/customizations/categories/:categoryId/options
router.get(
  '/categories/:categoryId/options',
  param('categoryId').isInt().withMessage('ID de categoría inválido'),
  handleInputErrors,
  CustomizationController.getOptionsByCategory
);

// POST /api/admin/customizations/categories/:categoryId/options
router.post(
  '/categories/:categoryId/options',
  param('categoryId').isInt().withMessage('ID de categoría inválido'),
  body('name')
    .notEmpty()
    .trim()
    .withMessage('El nombre es obligatorio')
    .isLength({ max: 100 })
    .withMessage('El nombre no puede exceder 100 caracteres'),
  body('description')
    .optional()
    .trim(),
  body('priceModifier')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser un número positivo o 0'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('El orden debe ser un número positivo'),
  handleInputErrors,
  CustomizationController.createCustomizationOption
);

// PUT /api/admin/customizations/options/:id
router.put(
  '/options/:id',
  param('id').isInt().withMessage('ID inválido'),
  body('name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('El nombre no puede exceder 100 caracteres'),
  body('description')
    .optional()
    .trim(),
  body('priceModifier')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser un número positivo o 0'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('El orden debe ser un número positivo'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive debe ser booleano'),
  handleInputErrors,
  CustomizationController.updateCustomizationOption
);

// DELETE /api/admin/customizations/options/:id
router.delete(
  '/options/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.deleteCustomizationOption
);

// PATCH /api/admin/customizations/options/:id/toggle-status
router.patch(
  '/options/:id/toggle-status',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.toggleCustomizationOptionStatus
);


// ===== PERSONALIZACIÓN MASIVA =====

// GET /api/admin/customizations/products (con búsqueda)
router.get(
  '/products',
  CustomizationController.getCustomizableProducts
);

// POST /api/admin/customizations/bulk-assign
router.post(
  '/bulk-assign',
  body('productIds')
    .isArray({ min: 1 })
    .withMessage('Debes seleccionar al menos un producto'),
  body('productIds.*')
    .isInt()
    .withMessage('IDs de producto inválidos'),
  body('sizeIds')
    .optional()
    .isArray()
    .withMessage('Los tamaños deben ser un array'),
  body('customizationCategoryIds')
    .optional()
    .isArray()
    .withMessage('Las categorías deben ser un array'),
  handleInputErrors,
  CustomizationController.bulkAssignCustomizations
);


export default router;