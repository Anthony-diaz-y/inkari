import { Request, Response } from "express"
import {User, Order} from "../models"
import { hashPassword } from "../utils/auth"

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

  // Actualizar usuario (Admin) - Editar todos los campos permitidos
  static updateUser = async (req: Request, res: Response) => {
    const { id } = req.params
    const { name, email, dni, phone, birthYear, address, role, status, confirmed, password } = req.body

    try {
      const user = await User.findByPk(id)

      if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado' })
        return
      }

      // No permitir que un admin se quite el rol de admin a sí mismo
      if (user.id === req.user.id && user.role === 'admin' && role && role !== 'admin') {
        res.status(400).json({ error: 'No puedes quitarte el rol de administrador a ti mismo' })
        return
      }

      // No permitir que un admin cambie su propio estado
      if (user.id === req.user.id && status && status !== user.status) {
        res.status(400).json({ error: 'No puedes cambiar tu propio estado' })
        return
      }

      // Validaciones de unicidad
      if (email && email !== user.email) {
        const exists = await User.findOne({ where: { email } })
        if (exists) {
          res.status(409).json({ error: 'Email ya registrado' })
          return
        }
      }

      if (dni && dni !== user.dni) {
        const exists = await User.findOne({ where: { dni } })
        if (exists) {
          res.status(409).json({ error: 'DNI ya registrado' })
          return
        }
      }

      // Normalización y regla: si un campo viene como "" se considera ausente -> no se actualiza.
      // Para borrar explícitamente un campo el frontend debe enviar `null`.
      let normalizedPhone: string | null | undefined
      if (typeof phone === 'undefined') {
        normalizedPhone = undefined // no actualizar
      } else if (phone === '') {
        normalizedPhone = undefined // tratar vacío como ausente
      } else {
        normalizedPhone = phone // puede ser string o null
      }

      if (typeof normalizedPhone !== 'undefined' && normalizedPhone !== null && normalizedPhone !== user.phone) {
        const exists = await User.findOne({ where: { phone: normalizedPhone } })
        if (exists) {
          res.status(409).json({ error: 'Teléfono ya registrado' })
          return
        }
      }

      // Asignar campos permitidos (solo si vienen y no están vacíos). Para borrar: enviar null.
      if (typeof name !== 'undefined' && name !== '') user.name = name
      if (typeof email !== 'undefined' && email !== '') user.email = email
      if (typeof dni !== 'undefined' && dni !== '') user.dni = dni
      if (typeof normalizedPhone !== 'undefined') user.phone = normalizedPhone
      if (typeof birthYear !== 'undefined' && birthYear !== '') user.birthYear = birthYear
      if (typeof address !== 'undefined' && address !== '') user.address = address
      user.role = role ?? user.role
      user.status = status ?? user.status
      if (typeof confirmed !== 'undefined') user.confirmed = confirmed

      // Si se envió password (y pasó la validación), actualizamos el hash
      if (typeof password !== 'undefined' && password !== '') {
        // password no puede ser vacío (validado en la ruta). Hasheamos y actualizamos.
        user.password = await hashPassword(password)
      }

      await user.save()

      // Devolver usuario sin campos sensibles
      const updated = await User.findByPk(id, { attributes: { exclude: ['password', 'token'] } })

      res.json({ message: 'Usuario actualizado', user: updated })
    } catch (error: any) {
      console.error('Error en updateUser:', error)
      // Devolver mensaje más descriptivo en entorno de desarrollo
      const message = error?.message || 'Error al actualizar usuario'
      res.status(500).json({ error: message })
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