import { Request, Response } from 'express'
import sequelize from '../config/db' // ✅ CORREGIDO: Import por defecto
import { 
  User, 
  Order, 
  OrderItem, 
  Product, 
  ProductSize, 
  CustomizationOption,
  OrderItemCustomization 
} from '../models' 
import { hashPassword } from '../utils/auth' 

export class OrderController {

  static createOrder = async (req: Request, res: Response) => {
    // Iniciamos la transacción
    const t = await sequelize.transaction()

    try {
      const { 
        customer, // { name, email, phone, address }
        items,    // [{ productId, sizeId, quantity, customizations: [...] }]
        payment   // { paymentIntentId, method }
      } = req.body

      let userId = null
      let isNewUser = false
      let tempPassword = ""

      // -----------------------------------------------------
      // 1. GESTIÓN DE USUARIO (Invitado vs Logueado)
      // -----------------------------------------------------
      
      if (req.user) {
        // A. Usuario ya logueado
        userId = req.user.id
      } else {
        // B. Usuario Invitado
        const existingUser = await User.findOne({ where: { email: customer.email } })
        
        if (existingUser) {
          await t.rollback()
          return res.status(409).json({ 
            error: 'Ya existe una cuenta con este correo. Por favor inicia sesión.' 
          })
        }

        // Crear Usuario "Express"
        tempPassword = `Inkari${Math.floor(1000 + Math.random() * 9000)}!`
        const hashedPassword = await hashPassword(tempPassword)

        const newUser = await User.create({
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          password: hashedPassword,
          role: 'cliente',
          status: 'active',
          confirmed: true,
          address: customer.address 
        }, { transaction: t })

        userId = newUser.id
        isNewUser = true
      }

      // -----------------------------------------------------
      // 2. CALCULAR TOTALES
      // -----------------------------------------------------
      let subtotalOrder = 0
      const orderItemsToCreate = []

      for (const item of items) {
        const product = await Product.findByPk(item.productId)
        if (!product) throw new Error(`Producto ID ${item.productId} no encontrado`)

        let unitPrice = Number(product.basePrice)
        let sizeName = "Estándar"
        let sizePrice = 0

        // Tamaño
        if (item.sizeId) {
          const size = await ProductSize.findByPk(item.sizeId)
          if (size) {
            sizePrice = Number(size.priceModifier)
            unitPrice += sizePrice 
            sizeName = size.name
          }
        }

        // Personalizaciones
        let customizationsPrice = 0
        const customizationsData = []

        if (item.customizations && Array.isArray(item.customizations)) {
          for (const optionId of item.customizations) {
            const option = await CustomizationOption.findByPk(optionId, { include: ['category'] })
            
            if (option) {
              const cPrice = Number(option.priceModifier)
              customizationsPrice += cPrice
              
              customizationsData.push({
                customizationOptionId: option.id,
                price: cPrice,
                optionName: option.name, 
                categoryName: option.category?.name || 'Personalización'
              })
            }
          }
        }

        const singleItemTotal = unitPrice + customizationsPrice
        const lineTotal = singleItemTotal * item.quantity
        
        subtotalOrder += lineTotal

        orderItemsToCreate.push({
          productId: product.id,
          sizeId: item.sizeId || null,
          quantity: item.quantity,
          unitPrice: unitPrice, 
          sizePrice: sizePrice,
          customizationsPrice: customizationsPrice,
          totalPrice: lineTotal,
          productName: product.name,
          sizeName: sizeName,
          _tempCustomizations: customizationsData 
        })
      }

      // -----------------------------------------------------
      // 3. CREAR LA ORDEN
      // -----------------------------------------------------
      const order = await Order.create({
        userId: userId,
        orderNumber: `ORD-${Date.now()}`, 
        status: 'pagado', 
        subtotal: subtotalOrder,
        total: subtotalOrder, 
        deliveryAddress: customer.address,
        contactPhone: customer.phone,
        paymentIntentId: payment.paymentIntentId || 'cash_test', 
        isPaid: true,
        paidAt: new Date()
      }, { transaction: t })

      // -----------------------------------------------------
      // 4. INSERTAR DETALLES
      // -----------------------------------------------------
      for (const itemData of orderItemsToCreate) {
        const createdItem = await OrderItem.create({
          orderId: order.id,
          productId: itemData.productId,
          sizeId: itemData.sizeId,
          quantity: itemData.quantity,
          unitPrice: itemData.unitPrice,
          sizePrice: itemData.sizePrice,
          customizationsPrice: itemData.customizationsPrice,
          totalPrice: itemData.totalPrice,
          productName: itemData.productName,
          sizeName: itemData.sizeName
        }, { transaction: t })

        if (itemData._tempCustomizations.length > 0) {
          const custs = itemData._tempCustomizations.map((c: any) => ({
            orderItemId: createdItem.id,
            customizationOptionId: c.customizationOptionId,
            price: c.price,
            optionName: c.optionName,
            categoryName: c.categoryName
          }))
          
          await OrderItemCustomization.bulkCreate(custs, { transaction: t })
        }
      }

      await t.commit() 

      // -----------------------------------------------------
      // 5. RESPUESTA
      // -----------------------------------------------------
      res.status(201).json({
        message: 'Orden creada exitosamente',
        orderId: order.id,
        orderNumber: order.orderNumber,
        isNewUser,
        tempPassword: isNewUser ? tempPassword : null 
      })

    } catch (error) {
      await t.rollback() 
      console.error('Error creando orden:', error)
      res.status(500).json({ error: 'Hubo un error al procesar la orden' })
    }
  }
}