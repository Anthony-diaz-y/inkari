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
