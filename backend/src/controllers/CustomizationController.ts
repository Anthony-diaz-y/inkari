import { Request, Response } from "express"
import { 
  CustomizationCategory, 
  CustomizationOption, 
  ProductCustomization, 
  Product 
} from "../models"

export class CustomizationController {
  
  // ===== CATEGORÍAS DE PERSONALIZACIÓN =====
  
  // Obtener todas las categorías de personalización
  static getAllCustomizationCategories = async (req: Request, res: Response) => {
    try {
      const categories = await CustomizationCategory.findAll({
        where: { isActive: true },
        include: [{
          model: CustomizationOption,
          as: 'options',
          where: { isActive: true },
          required: false
        }],
        order: [
          ['sortOrder', 'ASC'],
          [{ model: CustomizationOption, as: 'options' }, 'sortOrder', 'ASC']
        ]
      })
      
      res.json(categories)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener categorías' })
    }
  }

  // Crear categoría de personalización
  static createCustomizationCategory = async (req: Request, res: Response) => {
    const { name, description, allowMultiple, maxSelections, sortOrder } = req.body
    
    try {
      const category = await CustomizationCategory.create({
        name,
        description,
        allowMultiple: allowMultiple || false,
        maxSelections: maxSelections || 1,
        sortOrder: sortOrder || 0
      })
      
      res.status(201).json({ message: 'Categoría de personalización creada', category })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al crear categoría' })
    }
  }

  // Actualizar categoría de personalización
  static updateCustomizationCategory = async (req: Request, res: Response) => {
    const { id } = req.params
    const { name, description, allowMultiple, maxSelections, sortOrder, isActive } = req.body
    
    try {
      const category = await CustomizationCategory.findByPk(id)
      
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' })
        return
      }
      
      category.name = name ?? category.name
      category.description = description ?? category.description
      category.allowMultiple = allowMultiple ?? category.allowMultiple
      category.maxSelections = maxSelections ?? category.maxSelections
      category.sortOrder = sortOrder ?? category.sortOrder
      category.isActive = isActive ?? category.isActive
      
      await category.save()
      
      res.json({ message: 'Categoría actualizada', category })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar categoría' })
    }
  }

  // Eliminar categoría de personalización
  static deleteCustomizationCategory = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const category = await CustomizationCategory.findByPk(id)
      
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' })
        return
      }
      
      await category.destroy()
      
      res.json({ message: 'Categoría eliminada' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar categoría' })
    }
  }

  // ===== OPCIONES DE PERSONALIZACIÓN =====
  
  // Obtener opciones de una categoría
  static getOptionsByCategory = async (req: Request, res: Response) => {
    const { categoryId } = req.params
    
    try {
      const options = await CustomizationOption.findAll({
        where: { 
          categoryId,
          isActive: true 
        },
        order: [['sortOrder', 'ASC']]
      })
      
      res.json(options)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener opciones' })
    }
  }

  // Crear opción de personalización
  static createCustomizationOption = async (req: Request, res: Response) => {
    const { categoryId } = req.params
    const { name, description, priceModifier, isDefault, sortOrder } = req.body
    
    try {
      // Verificar que la categoría existe
      const category = await CustomizationCategory.findByPk(categoryId)
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' })
        return
      }
      
      const option = await CustomizationOption.create({
        categoryId,
        name,
        description,
        priceModifier: priceModifier || 0,
        isDefault: isDefault || false,
        sortOrder: sortOrder || 0
      })
      
      res.status(201).json({ message: 'Opción creada', option })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al crear opción' })
    }
  }

  // Actualizar opción de personalización
  static updateCustomizationOption = async (req: Request, res: Response) => {
    const { id } = req.params
    const { name, description, priceModifier, isDefault, sortOrder, isActive } = req.body
    
    try {
      const option = await CustomizationOption.findByPk(id)
      
      if (!option) {
        res.status(404).json({ error: 'Opción no encontrada' })
        return
      }
      
      option.name = name ?? option.name
      option.description = description ?? option.description
      option.priceModifier = priceModifier ?? option.priceModifier
      option.isDefault = isDefault ?? option.isDefault
      option.sortOrder = sortOrder ?? option.sortOrder
      option.isActive = isActive ?? option.isActive
      
      await option.save()
      
      res.json({ message: 'Opción actualizada', option })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar opción' })
    }
  }

  // Eliminar opción de personalización
  static deleteCustomizationOption = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const option = await CustomizationOption.findByPk(id)
      
      if (!option) {
        res.status(404).json({ error: 'Opción no encontrada' })
        return
      }
      
      await option.destroy()
      
      res.json({ message: 'Opción eliminada' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar opción' })
    }
  }

  // ===== VINCULAR PERSONALIZACIONES A PRODUCTOS =====
  
  // Obtener personalizaciones de un producto
  static getProductCustomizations = async (req: Request, res: Response) => {
    const { productId } = req.params
    
    try {
      const customizations = await ProductCustomization.findAll({
        where: { productId },
        include: [{
          model: CustomizationCategory,
          as: 'customizationCategory',
          include: [{
            model: CustomizationOption,
            as: 'options',
            where: { isActive: true },
            required: false
          }]
        }],
        order: [
          ['sortOrder', 'ASC'],
          [{ model: CustomizationCategory, as: 'customizationCategory' }, { model: CustomizationOption, as: 'options' }, 'sortOrder', 'ASC']
        ]
      })
      
      res.json(customizations)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener personalizaciones' })
    }
  }

  // Vincular categoría de personalización a producto
  static addCustomizationToProduct = async (req: Request, res: Response) => {
    const { productId } = req.params
    const { customizationCategoryId, isRequired, sortOrder } = req.body
    
    try {
      // Verificar que el producto existe
      const product = await Product.findByPk(productId)
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      // Verificar que la categoría existe
      const category = await CustomizationCategory.findByPk(customizationCategoryId)
      if (!category) {
        res.status(404).json({ error: 'Categoría de personalización no encontrada' })
        return
      }
      
      // Verificar que no esté ya vinculada
      const exists = await ProductCustomization.findOne({
        where: { productId, customizationCategoryId }
      })
      
      if (exists) {
        res.status(400).json({ error: 'Esta personalización ya está vinculada al producto' })
        return
      }
      
      const customization = await ProductCustomization.create({
        productId,
        customizationCategoryId,
        isRequired: isRequired || false,
        sortOrder: sortOrder || 0
      })
      
      res.status(201).json({ message: 'Personalización vinculada', customization })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al vincular personalización' })
    }
  }

  // Actualizar vinculación de personalización
  static updateProductCustomization = async (req: Request, res: Response) => {
    const { id } = req.params
    const { isRequired, sortOrder } = req.body
    
    try {
      const customization = await ProductCustomization.findByPk(id)
      
      if (!customization) {
        res.status(404).json({ error: 'Vinculación no encontrada' })
        return
      }
      
      customization.isRequired = isRequired ?? customization.isRequired
      customization.sortOrder = sortOrder ?? customization.sortOrder
      
      await customization.save()
      
      res.json({ message: 'Vinculación actualizada', customization })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar vinculación' })
    }
  }

  // Desvincular personalización de producto
  static removeCustomizationFromProduct = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const customization = await ProductCustomization.findByPk(id)
      
      if (!customization) {
        res.status(404).json({ error: 'Vinculación no encontrada' })
        return
      }
      
      await customization.destroy()
      
      res.json({ message: 'Personalización desvinculada' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al desvincular personalización' })
    }
  }
}