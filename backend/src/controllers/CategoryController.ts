import { Request, Response } from "express"
import { Category, Product } from "../models"

export class CategoryController {
  
  static getAllCategories = async (req: Request, res: Response) => {
    try {
      const categories = await Category.findAll({
        where: { isActive: true },
        attributes: ['id', 'name', 'description', 'image'],
        order: [['name', 'ASC']]
      })
      res.json(categories)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener categorías' })
    }
  }

  static getAdminCategories = async (req: Request, res: Response) => {
    try {
      const categories = await Category.findAll({
        include: [{
          model: Product,
          as: 'products',
          attributes: ['id']
        }],
        order: [['name', 'ASC']]
      })
      
      const categoriesWithCount = categories.map(cat => ({
        ...cat.toJSON(),
        productCount: cat.products?.length || 0
      }))
      
      res.json(categoriesWithCount)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener categorías' })
    }
  }

  static getCategoryById = async (req: Request, res: Response) => {
    const { id } = req.params
    try {
      const category = await Category.findByPk(id)
      
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' })
        return
      }
      
      res.json(category)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener categoría' })
    }
  }

  static createCategory = async (req: Request, res: Response) => {
    const { name, description, image } = req.body
    
    try {
      // ✅ Verificar si ya existe una categoría con ese nombre
      const existingCategory = await Category.findOne({
        where: { name: name.trim() }
      })
      
      if (existingCategory) {
        res.status(409).json({ error: 'Ya existe una categoría con ese nombre' })
        return
      }
      
      const category = await Category.create({
        name: name.trim(),
        description: description?.trim(),
        image
      })
      
      res.status(201).json({ message: 'Categoría creada', category })
    } catch (error) {
      console.error(error)
      
      // Manejo de errores de Sequelize
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(409).json({ error: 'Ya existe una categoría con ese nombre' })
        return
      }
      
      res.status(500).json({ error: 'Error al crear categoría' })
    }
  }

  static updateCategory = async (req: Request, res: Response) => {
    const { id } = req.params
    const { name, description, image, isActive } = req.body
    
    try {
      const category = await Category.findByPk(id)
      
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' })
        return
      }
      
      // ✅ Si se cambia el nombre, verificar que no exista otro con ese nombre
      if (name && name.trim() !== category.name) {
        const existingCategory = await Category.findOne({
          where: { name: name.trim() }
        })
        
        if (existingCategory) {
          res.status(409).json({ error: 'Ya existe una categoría con ese nombre' })
          return
        }
      }
      
      category.name = name ? name.trim() : category.name
      category.description = description ? description.trim() : category.description
      category.image = image ?? category.image
      category.isActive = isActive ?? category.isActive
      
      await category.save()
      
      res.json({ message: 'Categoría actualizada', category })
    } catch (error) {
      console.error(error)
      
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(409).json({ error: 'Ya existe una categoría con ese nombre' })
        return
      }
      
      res.status(500).json({ error: 'Error al actualizar categoría' })
    }
  }

  static deleteCategory = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const category = await Category.findByPk(id, {
        include: [{
          model: Product,
          as: 'products'
        }]
      })
      
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' })
        return
      }
      
      if (category.products && category.products.length > 0) {
        res.status(400).json({ 
          error: 'No se puede eliminar una categoría con productos asociados. Primero elimina o reasigna los productos.' 
        })
        return
      }
      
      category.isActive = false
      await category.save()
      
      res.json({ message: 'Categoría desactivada' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar categoría' })
    }
  }

  static hardDeleteCategory = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const category = await Category.findByPk(id, {
        include: [{
          model: Product,
          as: 'products'
        }]
      })
      
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' })
        return
      }
      
      if (category.products && category.products.length > 0) {
        res.status(400).json({ 
          error: 'No se puede eliminar una categoría con productos asociados' 
        })
        return
      }
      
      await category.destroy()
      
      res.json({ message: 'Categoría eliminada permanentemente' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar categoría' })
    }
  }
}