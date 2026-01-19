import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorizeAdmin } from '../../middleware/admin';
import administrationRouter from './administrationRouter';
import categoryRouter from './categoryRouter';
import customizationCategoryRouter from './customizationCategoryRouter';
import productRouter from './productRouter';
import userRouter from './userRouter';

const router = Router();

router.use((req, res, next) => {
	console.log(`ENTRANDO A RUTAS ADMIN: ${req.method} ${req.url}`);
	next();
});

// Todas las rutas admin requieren autenticación
router.use(authenticate);
router.use(authorizeAdmin);

// Montar sub-routers
router.use('/dashboard', administrationRouter);
router.use('/users', userRouter);
router.use('/products', productRouter);
router.use('/categories', categoryRouter);
router.use('/customizations', customizationCategoryRouter);

export default router;
