import { Router } from 'express';
import { body, param } from 'express-validator';
import { authorizeAdminOrManager } from '../../middleware/admin';
import { handleInputErrors } from '../../middleware/validation';
import { SizeController } from '../../controllers/SizeController';

const router = Router();

router.use(authorizeAdminOrManager);

// GET /api/admin/sizes
router.get('/', SizeController.getAllSizes);

// GET /api/admin/sizes/:id
router.get(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  SizeController.getSizeById
);

// POST /api/admin/sizes
router.post(
  '/',
  body('name')
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres')
    .trim(),
  body('basePriceModifier')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser mayor o igual a 0'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('El orden debe ser un número entero positivo'),
  handleInputErrors,
  SizeController.createSize
);

// PUT /api/admin/sizes/:id
router.put(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  SizeController.updateSize
);

// DELETE /api/admin/sizes/:id (soft delete)
router.delete(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  SizeController.deleteSize
);

// DELETE /api/admin/sizes/:id/hard (hard delete)
router.delete(
  '/:id/hard',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  SizeController.hardDeleteSize
);

export default router;
