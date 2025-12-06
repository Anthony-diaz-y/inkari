import { Request, Response } from "express"
import { Op } from "sequelize"
import { User, Order, OrderItem, Product } from "../models"

export class ClientController {

  // 1. OBTENER PERFIL (GET)
  static getProfile = async (req: Request, res: Response) => {
    // req.user ya viene del middleware authenticate
    const { id } = req.user 
    
    try {
      const user = await User.findByPk(id, {
        attributes: ['name', 'email', 'dni', 'phone', 'address'] // Solo lo que quieres mostrar
      })

      if (!user) {
         res.status(404).json({ error: 'Usuario no encontrado' })
         return 
      }

      res.json(user)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Hubo un error al obtener el perfil' })
    }
  }

  // 2. ACTUALIZAR PERFIL (PUT) - DNI y Celular
  static updateProfile = async (req: Request, res: Response) => {
    const { id } = req.user
    const { dni, phone, address } = req.body

    try {
      const user = await User.findByPk(id)
      
      if (!user) {
         res.status(404).json({ error: 'Usuario no encontrado' })
         return 
      }

      // Validación: Si cambia el DNI, verificar que no esté ocupado por otro
      if (dni && dni !== user.dni) {
        const existsDni = await User.findOne({ where: { dni } })
        if (existsDni) {
           res.status(409).json({ error: 'Ese DNI ya está registrado por otro usuario' })
           return 
        }
      }

      // Validación: Si cambia el Teléfono, verificar duplicados
      if (phone && phone !== user.phone) {
        const existsPhone = await User.findOne({ where: { phone } })
        if (existsPhone) {
           res.status(409).json({ error: 'Ese teléfono ya está registrado' })
           return 
        }
      }

      // Actualizamos campos permitidos (Email NO se toca)
      user.dni = dni || user.dni
      user.phone = phone || user.phone
      user.address = address || user.address // Ya que estamos, dejamos actualizar dirección

      await user.save()
      
      res.json({ message: 'Perfil actualizado correctamente' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Hubo un error al actualizar el perfil' })
    }
  }

  // 3. HISTORIAL DE COMPRAS (GET) - Último mes
  static getPurchaseHistory = async (req: Request, res: Response) => {
    const { id } = req.user
    
    // Calcular fecha de hace 30 días
    const oneMonthAgo = new Date()
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 30)

    try {
      const orders = await Order.findAll({
        where: {
          userId: id,
          createdAt: {
            [Op.gte]: oneMonthAgo // Mayor o igual a hace 30 días
          }
        },
        include: [
          {
            model: OrderItem,
            as: 'items',
            include: [
                {
                    model: Product, // Opcional: Para mostrar la foto del producto
                    attributes: ['image']
                }
            ]
          }
        ],
        order: [['createdAt', 'DESC']] // Las más recientes primero
      })

      res.json(orders)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Hubo un error al obtener el historial' })
    }
  }
}