import { Router } from 'express';
import { body } from 'express-validator';
import { ClientController } from '../controllers/ClientController';
import { authenticate } from '../middleware/auth';
import { handleInputErrors } from '../middleware/validation';
import { AuthController } from '../controllers/AuthController';
import { CouponController } from '../controllers/CouponController';

const router = Router();

// RUTA PÚBLICA: Validar cupón
router.post('/coupons/validate', CouponController.validateCoupon);

// Todas las rutas requieren estar logueado
router.use(authenticate);

// ===== PERFIL =====
router.get('/profile', ClientController.getProfile);

router.put(
	'/profile',
	body('dni').optional().isLength({ min: 8, max: 20 }).withMessage('DNI inválido'),
	body('phone').optional().isMobilePhone('any').withMessage('Teléfono inválido'),
	handleInputErrors,
	ClientController.updateProfile,
);

// ===== SEGURIDAD =====
// Reusamos la lógica de AuthController que ya tenías para passwords
router.post(
	'/change-password',
	body('current_password').notEmpty().withMessage('El password actual es obligatorio'),
	body('new_password').isLength({ min: 8 }).withMessage('El nuevo password debe tener mínimo 8 caracteres'),
	handleInputErrors,
	AuthController.updateCurrentUserPassword,
);

// ===== COMPRAS =====
router.get('/orders/history', ClientController.getPurchaseHistory);

export default router;
