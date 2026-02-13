import { Router } from 'express';
import { body, param } from 'express-validator';
import { authorizeAdminOrManager } from '../../middleware/admin';
import { handleInputErrors } from '../../middleware/validation';
import { ProductController } from '../../controllers/ProductController';
import { InventoryController } from '../../controllers/InventoryController'; 
import { ProductSizeController } from '../../controllers/ProductSizeController';
import { CustomizationController } from '../../controllers/CustomizationController';
import { upload } from '../../middleware/upload';
const router = Router();

// Todas requieren admin o manager
router.use(authorizeAdminOrManager);

// ===== PRODUCTOS =====

// GET /api/admin/products/inventory/low-stock (Alertas de stock bajo gestionadas por InventoryController)
router.get('/inventory/low-stock', InventoryController.getLowStockProducts);

// GET /api/admin/products
router.get('/', ProductController.getAdminProducts);

// GET /api/admin/products/:id
router.get('/:id', param('id').isInt().withMessage('ID inválido'), handleInputErrors, ProductController.getProductById);

// POST /api/admin/products
router.post(
  '/',
  upload.single('image'),

  body('name')
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .isLength({ min: 3, max: 150 })
    .withMessage('El nombre debe tener entre 3 y 150 caracteres')
    .trim(),
  body('basePrice').isFloat({ min: 0.01 }).withMessage('El precio debe ser mayor a 0'),
  body('stock').isInt({ min: 0 }).withMessage('El stock debe ser un número entero positivo'),
  body('categoryId').isInt().withMessage('Categoría inválida'),
  body('subtitle').optional().isLength({ max: 200 }).withMessage('El subtítulo no puede exceder 200 caracteres').trim(),

  handleInputErrors,
  ProductController.createProduct,
);

// PUT /api/admin/products/:id
router.put(
  '/:id',
  upload.single('image'),
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  ProductController.updateProduct,
);

// DELETE /api/admin/products/:id
router.delete('/:id', param('id').isInt().withMessage('ID inválido'), handleInputErrors, ProductController.deleteProduct);

// ===== TAMAÑOS DE PRODUCTO =====
// GET /api/admin/products/:productId/sizes
router.get(
  '/:productId/sizes',
  param('productId').isInt().withMessage('ID inválido'),
  handleInputErrors,
  ProductSizeController.getSizesByProduct,
);

// POST /api/admin/products/:productId/sizes
router.post(
  '/:productId/sizes',
  param('productId').isInt().withMessage('ID inválido'),
  body('name').notEmpty().withMessage('El nombre es obligatorio'),
  body('priceModifier').isFloat({ min: 0 }).withMessage('Precio modificador inválido'),
  handleInputErrors,
  ProductSizeController.createSize,
);

// PUT /api/admin/products/sizes/:id
router.put('/sizes/:id', param('id').isInt().withMessage('ID inválido'), handleInputErrors, ProductSizeController.updateSize);

// DELETE /api/admin/products/sizes/:id
router.delete('/sizes/:id', param('id').isInt().withMessage('ID inválido'), handleInputErrors, ProductSizeController.deleteSize);

// PUT /api/admin/products/sizes/order
router.put(
  '/sizes/order',
  body('sizes').isArray().withMessage('Debe ser un array'),
  handleInputErrors,
  ProductSizeController.updateSizesOrder,
);

// ===== PERSONALIZACIONES DE PRODUCTO =====
// GET /api/admin/products/:productId/customizations
router.get(
  '/:productId/customizations',
  param('productId').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.getProductCustomizations,
);

// POST /api/admin/products/:productId/customizations
router.post(
  '/:productId/customizations',
  param('productId').isInt().withMessage('ID inválido'),
  body('customizationCategoryId').isInt().withMessage('ID de categoría inválido'),
  handleInputErrors,
  CustomizationController.addCustomizationToProduct,
);
// DELETE /api/admin/products/:productId/remove-all-customizations
router.delete(
  '/:productId/remove-all-customizations',
  param('productId').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.removeAllCustomizationsFromProduct
);

// DELETE /api/admin/products/customizations/:id (desvincular 1 categoría específica)
router.delete(
  '/customizations/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  CustomizationController.removeCustomizationFromProduct,
);

export default router;