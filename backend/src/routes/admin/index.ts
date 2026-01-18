import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import administrationRouter from './administrationRouter';
import categoryRouter from './categoryRouter';
import customizationCategoryRouter from './customizationCategoryRouter';
import productRouter from './productRouter';
import userRouter from './userRouter';

const router = Router();

// Todas las rutas admin requieren autenticación
router.use(authenticate);

// Montar sub-routers
router.use('/users', userRouter);
router.use('/products', productRouter);
router.use('/categories', categoryRouter);
router.use('/customizations', customizationCategoryRouter);
router.use('/dashboard', administrationRouter);

export default router;
