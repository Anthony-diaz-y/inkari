import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import userRouter from './userRouter';
import productRouter from './productRouter';
import categoryRouter from './categoryRouter';
import customizationCategoryRouter from './customizationCategoryRouter';
import administrationRouter from './administrationRouter';
import AdminController from '../../controllers/AdminDashboardController';
import { authorizeAdmin } from '../../middleware/admin';
//import orderRouter from './orderRouter'
//import statsRouter from './statsRouter'

const router = Router();

// Todas las rutas admin requieren autenticación
router.use(authenticate);

// Montar sub-routers
router.use('/users', userRouter);
router.use('/products', productRouter);
router.use('/categories', categoryRouter);
router.use('/customizations', customizationCategoryRouter);
router.use('/', administrationRouter);

export default router;
