import { Request, Response } from "express"
import { ProductSize, Product } from "../models"  
export class ProductSizeController {
  
  // Obtener tamaños de un producto
  static getSizesByProduct = async (req: Request, res: Response) => {
    const { productId } = req.params
    
    try {
      const sizes = await ProductSize.findAll({
        where: { 
          productId,
          isActive: true 
        },
        order: [['sortOrder', 'ASC']]
      })
      
      res.json(sizes)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener tamaños' })
    }
  }

  // Crear tamaño para un producto
  static createSize = async (req: Request, res: Response) => {
    const { productId } = req.params
    const { name, priceModifier, mlSize, sortOrder } = req.body
    
    try {
      // Verificar que el producto existe
      const product = await Product.findByPk(productId)
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      const size = await ProductSize.create({
        productId,
        name,
        priceModifier: priceModifier || 0,
        mlSize,
        sortOrder: sortOrder || 0
      })
      
      res.status(201).json({ message: 'Tamaño creado', size })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al crear tamaño' })
    }
  }

  // Actualizar tamaño
  static updateSize = async (req: Request, res: Response) => {
    const { id } = req.params
    const { name, priceModifier, mlSize, sortOrder, isActive } = req.body
    
    try {
      const size = await ProductSize.findByPk(id)
      
      if (!size) {
        res.status(404).json({ error: 'Tamaño no encontrado' })
        return
      }
      
      size.name = name ?? size.name
      size.priceModifier = priceModifier ?? size.priceModifier
      size.isActive = isActive ?? size.isActive
      
      await size.save()
      
      res.json({ message: 'Tamaño actualizado', size })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar tamaño' })
    }
  }

  // Eliminar tamaño
  static deleteSize = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const size = await ProductSize.findByPk(id)
      
      if (!size) {
        res.status(404).json({ error: 'Tamaño no encontrado' })
        return
      }
      
      await size.destroy()
      
      res.json({ message: 'Tamaño eliminado' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar tamaño' })
    }
  }

  // Actualizar orden de múltiples tamaños
  static updateSizesOrder = async (req: Request, res: Response) => {
    const { sizes } = req.body // Array de { id, sortOrder }
    
    try {
      for (const item of sizes) {
        await ProductSize.update(
          { sortOrder: item.sortOrder },
          { where: { id: item.id } }
        )
      }
      
      res.json({ message: 'Orden actualizado' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar orden' })
    }
  }
}