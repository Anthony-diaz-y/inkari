import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/AuthController';
import { ClientController } from '../controllers/ClientController';
import { authenticate } from '../middleware/auth';
import { handleInputErrors } from '../middleware/validation';

const router = Router();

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

// Generar recibo en PDF de un pedido
router.get('/orders/:orderId/receipt', ClientController.generateReceipt);

export default router;
