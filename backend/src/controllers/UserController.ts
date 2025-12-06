import { Request, Response } from "express"
import {User, Order} from "../models"

export class UserController {
  
  // Obtener todos los usuarios (Admin)
  static getAllUsers = async (req: Request, res: Response) => {
    const { role, status } = req.query
    
    try {
      const where: any = {}
      
      if (role) {
        where.role = role
      }
      
      if (status) {
        where.status = status
      }
      
      const users = await User.findAll({
        where,
        attributes: ['id', 'name', 'email', 'phone', 'role', 'status', 'confirmed', 'createdAt'],
        include: [{
          model: Order,
          as: 'orders',
          attributes: ['id']
        }],
        order: [['createdAt', 'DESC']]
      })
      
      const usersWithOrderCount = users.map(user => ({
        ...user.toJSON(),
        orderCount: user.orders?.length || 0
      }))
      
      res.json(usersWithOrderCount)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener usuarios' })
    }
  }

  // Obtener usuario por ID (Admin)
  static getUserById = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const user = await User.findByPk(id, {
        attributes: { exclude: ['password', 'token'] },
        include: [{
          model: Order,
          limit: 10,
          order: [['createdAt', 'DESC']]
        }]
      })
      
      if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado' })
        return
      }
      
      res.json(user)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener usuario' })
    }
  }

  // Cambiar rol de usuario (Solo Admin)
  static updateUserRole = async (req: Request, res: Response) => {
    const { id } = req.params
    const { role } = req.body
    
    try {
      const user = await User.findByPk(id)
      
      if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado' })
        return
      }
      
      // No permitir que un usuario se quite el rol de admin a sí mismo
      if (user.id === req.user.id && user.role === 'admin' && role !== 'admin') {
        res.status(400).json({ error: 'No puedes quitarte el rol de administrador a ti mismo' })
        return
      }
      
      user.role = role
      await user.save()
      
      res.json({ message: 'Rol actualizado', user: { id: user.id, name: user.name, role: user.role } })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar rol' })
    }
  }

  // Cambiar estado de usuario (Admin)
  static updateUserStatus = async (req: Request, res: Response) => {
    const { id } = req.params
    const { status } = req.body
    
    try {
      const user = await User.findByPk(id)
      
      if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado' })
        return
      }
      
      // No permitir que un admin se banee o desactive a sí mismo
      if (user.id === req.user.id) {
        res.status(400).json({ error: 'No puedes cambiar tu propio estado' })
        return
      }
      
      user.status = status
      await user.save()
      
      res.json({ message: 'Estado actualizado', user: { id: user.id, name: user.name, status: user.status } })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar estado' })
    }
  }

  // Banear usuario (Admin)
  static banUser = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const user = await User.findByPk(id)
      
      if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado' })
        return
      }
      
      if (user.id === req.user.id) {
        res.status(400).json({ error: 'No puedes banearte a ti mismo' })
        return
      }
      
      user.status = 'banned'
      await user.save()
      
      res.json({ message: 'Usuario baneado' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al banear usuario' })
    }
  }

  // Desbanear usuario (Admin)
  static unbanUser = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const user = await User.findByPk(id)
      
      if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado' })
        return
      }
      
      user.status = 'active'
      await user.save()
      
      res.json({ message: 'Usuario desbaneado' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al desbanear usuario' })
    }
  }

  // Eliminar usuario permanentemente (Solo Admin)
  static deleteUser = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const user = await User.findByPk(id, {
        include: [Order]
      })
      
      if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado' })
        return
      }
      
      if (user.id === req.user.id) {
        res.status(400).json({ error: 'No puedes eliminarte a ti mismo' })
        return
      }
      
      // Verificar si tiene pedidos
      if (user.orders && user.orders.length > 0) {
        res.status(400).json({ 
          error: 'No se puede eliminar un usuario con pedidos asociados. Considera banearlo en su lugar.' 
        })
        return
      }
      
      await user.destroy()
      
      res.json({ message: 'Usuario eliminado permanentemente' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar usuario' })
    }
  }

  // Obtener estadísticas de usuarios (Admin)
  static getUserStats = async (req: Request, res: Response) => {
    try {
      const totalUsers = await User.count()
      const activeUsers = await User.count({ where: { status: 'active' } })
      const bannedUsers = await User.count({ where: { status: 'banned' } })
      const admins = await User.count({ where: { role: 'admin' } })
      const managers = await User.count({ where: { role: 'manager' } })
      const customers = await User.count({ where: { role: 'customer' } })
      
      res.json({
        total: totalUsers,
        byStatus: {
          active: activeUsers,
          banned: bannedUsers,
          inactive: totalUsers - activeUsers - bannedUsers
        },
        byRole: {
          admin: admins,
          manager: managers,
          customer: customers
        }
      })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener estadísticas' })
    }
  }
}