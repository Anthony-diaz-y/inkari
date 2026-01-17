import { Router } from 'express';
// Importa la CLASE completa
import { OrderController } from '../controllers/OrderController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Llama al método estático de la clase
router.post('/create-intent', authenticate, OrderController.createPaymentIntent);

export default router;
