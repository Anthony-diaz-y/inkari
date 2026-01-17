import { Router } from 'express'
import { body, param } from 'express-validator'
import { authorizeAdmin } from '../../middleware/admin'
import { handleInputErrors } from '../../middleware/validation'
import { UserController } from '../../controllers/UserController'

const router = Router()

// Todas requieren ser admin
router.use(authorizeAdmin)

// GET /api/admin/users
router.get('/', UserController.getAllUsers)

// GET /api/admin/users/stats
router.get('/stats', UserController.getUserStats)

// GET /api/admin/users/:id
router.get(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  UserController.getUserById
)

// PUT /api/admin/users/:id
router.put(
  '/:id',
  param('id').isInt().withMessage('ID inválido'),
  // Si el campo viene vacío (""), lo tratamos como ausente y no se actualiza.
  body('name').optional({ checkFalsy: true }).isString().withMessage('Nombre inválido'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Email inválido'),
  body('dni').optional({ checkFalsy: true }).isLength({ min: 8, max: 20 }).withMessage('DNI inválido'),
  body('phone').optional({ checkFalsy: true }).isMobilePhone('any').withMessage('Teléfono inválido'),
  body('password').optional({ checkFalsy: true }).isLength({ min: 8 }).withMessage('El password debe tener al menos 8 caracteres'),
  body('birthYear').optional({ checkFalsy: true }).isInt({ min: 1900, max: 2100 }).withMessage('Año inválido'),
  body('address').optional({ checkFalsy: true }).isString(),
  body('role').optional().isIn(['admin', 'encargado', 'cliente']).withMessage('Rol inválido'),
  body('status').optional().isIn(['active', 'inactive', 'baneaod']).withMessage('Estado inválido'),
  body('confirmed').optional().isBoolean().withMessage('Confirmed inválido'),
  handleInputErrors,
  UserController.updateUser
)

// PUT /api/admin/users/:id/role
router.put(
  '/:id/role',
  param('id').isInt().withMessage('ID inválido'),
  body('role')
    .isIn(['admin', 'encargado', 'cliente'])
    .withMessage('Rol inválido'),
  handleInputErrors,
  UserController.updateUserRole
)

// PUT /api/admin/users/:id/ban
router.put(
  '/:id/ban',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  UserController.banUser
)

// PUT /api/admin/users/:id/unban
router.put(
  '/:id/unban',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  UserController.unbanUser
)

export default router
