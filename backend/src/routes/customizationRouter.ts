import { Router } from 'express';
import { param } from 'express-validator';
import { handleInputErrors } from '../middleware/validation';
import { CustomizationController } from '../controllers/CustomizationController';

const router = Router();

// Rutas públicas para clientes (sin autenticación)

// GET /api/customizations/categories
router.get('/categories', CustomizationController.getActiveCustomizationCategories);

// GET /api/products/:productId/customizations
router.get(
  '/products/:productId/customizations',
  param('productId').isInt().withMessage('ID de producto inválido'),
  handleInputErrors,
  CustomizationController.getActiveProductCustomizations
);

export default router;
