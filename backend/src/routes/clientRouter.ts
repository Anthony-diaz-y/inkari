import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/AuthController';
import { ClientController } from '../controllers/ClientController';
import { authenticate } from '../middleware/auth';
import { handleInputErrors } from '../middleware/validation';
import { ProductController } from '../controllers/ProductController';
import { CategoryController } from '../controllers/CategoryController';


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

// ====== RUTAS PÚBLICAS DE CATEGORÍAS ======
router.get('/categories', CategoryController.getAllCategories);

// ====== RUTAS PÚBLICAS DE PRODUCTOS ======
router.get('/products', ProductController.getAllProducts); // Puede filtrar por ?categoryId=1
router.get('/products/popular', ProductController.getPopularProducts);
router.get('/products/:id', ProductController.getProductById);


// ===== COMPRAS =====
router.get('/orders/history', ClientController.getPurchaseHistory);

// Generar recibo en PDF de un pedido
router.get('/orders/:orderId/receipt', ClientController.generateReceipt);

export default router;
