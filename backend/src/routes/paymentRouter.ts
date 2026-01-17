import { Router } from 'express';
// Importa la CLASE completa
import { OrderController } from '../controllers/OrderController';
import { authenticateOptional } from '../middleware/auth';

const router = Router();

// Llama al método estático de la clase
router.post('/create-intent', authenticateOptional, OrderController.createPaymentIntent);

export default router;
