import { Request, Response } from "express"
import { 
  Category, 
  Product, 
  ProductSize, 
  ProductCustomization, 
  CustomizationCategory, 
  CustomizationOption 
} from "../models"
import { uploadImage, deleteImage, extractPublicId } from "../utils/upload"

export class ProductController {
  
  // ==========================================
  // PÚBLICO: Obtiene solo productos ACTIVOS (Para la tienda)
  // ==========================================
  static getAllProducts = async (req: Request, res: Response) => {
    const { categoryId } = req.query
    
    try {
      const where: any = { isActive: true } 
      
      if (categoryId) where.categoryId = categoryId
      
      const products = await Product.findAll({
        where,
        include: [
          {
            model: Category,
            as: 'category',
            where: { isActive: true },
            attributes: ['id', 'name']
          },
          {
            model: ProductSize,
            as: 'sizes',
            where: { isActive: true },
            required: false,
            attributes: ['id', 'name', 'priceModifier'] 
          }
        ],
        order: [
          ['name', 'ASC'],
          [{ model: ProductSize, as: 'sizes' }, 'priceModifier', 'ASC'] 
        ]
      })
      
      res.json(products)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener productos' })
    }
  }

  // ==========================================
  // ADMIN: Obtiene TODO (Activos e Inactivos)
  // ==========================================
  static getAdminProducts = async (req: Request, res: Response) => {

    
    try {
      const products = await Product.findAll({
        
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          },
          {
            model: ProductSize,
            as: 'sizes',
            attributes: ['id'],
            required: false
          }
        ],
        order: [['createdAt', 'DESC']]
      })
      
      const productsWithSizeCount = products.map(prod => ({
        ...prod.toJSON(),
        sizeCount: prod.sizes?.length || 0
      }))
      
      res.json(productsWithSizeCount)
    } catch (error) {
      console.error("Error en getAdminProducts:", error)
      res.status(500).json({ error: 'Error al obtener productos' })
    }
  }

  static getProductById = async (req: Request, res: Response) => {
    const { id } = req.params
    try {
      const product = await Product.findOne({
        where: { id }, // Quitamos isActive: true para poder editar productos desactivados
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          },
          {
            model: ProductSize,
            as: 'sizes',
            required: false,
            attributes: ['id', 'name', 'priceModifier']
          },
          {
            model: ProductCustomization,
            as: 'customizations',
            required: false,
            include: [{
              model: CustomizationCategory,
              as: 'customizationCategory',
              required: false,
              include: [{
                model: CustomizationOption,
                as: 'options',
                required: false
              }]
            }]
          }
        ],
        order: [
          [{ model: ProductSize, as: 'sizes' }, 'priceModifier', 'ASC'],
          [{ model: ProductCustomization, as: 'customizations' }, 'sortOrder', 'ASC']
        ]
      })
      
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      res.json(product)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener producto' })
    }
  }

  static createProduct = async (req: Request, res: Response) => {
    const { name, description, basePrice, stock, categoryId } = req.body
    
    try {
      if (!req.file) {
        res.status(400).json({ error: 'La imagen es obligatoria' })
        return
      }
      
      const category = await Category.findByPk(categoryId)
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' })
        return
      }
      
      const existingProduct = await Product.findOne({
        where: { name: name.trim(), categoryId }
      })
      if (existingProduct) {
        res.status(409).json({ error: 'Ya existe un producto con ese nombre en esta categoría' })
        return
      }
      
      if (basePrice < 0 || stock < 0) {
        res.status(400).json({ error: 'Valores numéricos inválidos' })
        return
      }
      
      const imageResult = await uploadImage(req.file, 'inkari/products')
      
      const product = await Product.create({
        name: name.trim(),
        description: description?.trim(),
        basePrice,
        stock,
        image: imageResult.url,
        categoryId,
        isActive: true
      })
      
      res.status(201).json({ message: 'Producto creado exitosamente', product })
    } catch (error: any) {
      console.error(error)
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(409).json({ error: 'Ya existe un producto con ese nombre' })
      } else {
        res.status(500).json({ error: 'Error al crear producto' })
      }
    }
  }

  static updateProduct = async (req: Request, res: Response) => {
    const { id } = req.params
    const { name, description, basePrice, stock, categoryId, isActive } = req.body
    
    try {
      const product = await Product.findByPk(id)
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      let newImageUrl = product.image
      if (req.file) {
        if (product.image) {
          const publicId = extractPublicId(product.image)
          if (publicId) await deleteImage(publicId).catch(console.error)
        }
        const imageResult = await uploadImage(req.file, 'inkari/products')
        newImageUrl = imageResult.url
      }
      
      product.name = name ? name.trim() : product.name
      product.description = description ? description.trim() : product.description
      product.basePrice = basePrice ?? product.basePrice
      product.stock = stock ?? product.stock
      product.image = newImageUrl
      product.categoryId = categoryId ?? product.categoryId
      
      if (isActive !== undefined) {
         product.isActive = String(isActive) === 'true'
      }
      
      await product.save()
      res.json({ message: 'Producto actualizado', product })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar producto' })
    }
  }

  static deleteProduct = async (req: Request, res: Response) => {
    const { id } = req.params
    try {
      const product = await Product.findByPk(id)
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      product.isActive = false
      await product.save()
      res.json({ message: 'Producto desactivado' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar producto' })
    }
  }
}