import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { body, param } from 'express-validator';
import { handleInputErrors } from '../middleware/validation';
import { authLimiter, limiter } from '../config/limiter';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post(
	'/create-account',
	authLimiter,
	body('name').notEmpty().withMessage('El nombre no puede ir vacio'),
	body('password').isLength({ min: 8 }).withMessage('El password es muy corto, minimo 8 caracteres'),
	body('dni').isLength({ min: 8 }).withMessage('El DNI es muy corto, minimo 8 caracteres'),
	body('email').isEmail().withMessage('Email no valido'),
	body('phone').notEmpty().withMessage('El telefono es obligatorio').isMobilePhone('any').withMessage('Telefono no valido'),
	handleInputErrors,
	AuthController.createAccount,
);

router.post(
	'/confirm-account',
	body('token').notEmpty().isLength({ min: 6, max: 6 }).withMessage('Token no valido'),
	handleInputErrors,
	AuthController.confirmAccount,
);

router.post(
	'/login',
	authLimiter,
	body('email').notEmpty().isEmail().withMessage('Email no valido'),
	body('password').notEmpty().withMessage('El password es obligatorio'),
	handleInputErrors,
	AuthController.login,
);

router.post('/google', AuthController.googleLogin);

router.post(
	'/forgot-password',
	authLimiter,
	body('email').isEmail().withMessage('Email no valido'),
	handleInputErrors,
	AuthController.forgotPassword,
);

router.post(
	'/validate-token',
	body('token').notEmpty().isLength({ min: 6, max: 6 }).withMessage('Token no valido'),
	handleInputErrors,
	AuthController.validateToken,
);

router.post(
	'/reset-password/:token',
	param('token').notEmpty().isLength({ min: 6, max: 6 }).withMessage('Token no valido'),
	body('password').isLength({ min: 8 }).withMessage('El password es muy corto, minimo 8 caracteres'),
	handleInputErrors,
	AuthController.resetPasswordWithToken,
);

router.get('/user', authenticate, AuthController.user);

router.post(
	'/update-password',
	authenticate,
	body('current_password').notEmpty().withMessage('El password es obligatorio'),
	body('new_password').isLength({ min: 8 }).withMessage('El password nuevo es muy corto, minimo 8 caracteres'),
	handleInputErrors,
	AuthController.updateCurrentUserPassword,
);

router.post(
	'/check-password',
	authenticate,
	body('password').notEmpty().withMessage('El password es obligatorio'),
	handleInputErrors,
	AuthController.checkPassword,
);

router.put(
	'/profile',
	authenticate,
	body('birthYear').optional().isInt({ min: 1900, max: 2100 }).withMessage('Año invalido'),
	body('address').optional().isString(),
	handleInputErrors,
	AuthController.updateProfile,
);

router.post('/resend-token', AuthController.resendToken);

router.post('/logout', AuthController.logout);

export default router;
