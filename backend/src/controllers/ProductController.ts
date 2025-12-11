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
  
  static getAllProducts = async (req: Request, res: Response) => {
    const { categoryId } = req.query // Quitamos 'featured'
    
    try {
      const where: any = { isActive: true }
      
      if (categoryId) where.categoryId = categoryId
      // Eliminado: if (featured === 'true') where.isFeatured = true
      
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
            // Eliminados: 'mlSize', 'sortOrder'
            attributes: ['id', 'name', 'priceModifier'] 
          }
        ],
        order: [
          // Eliminado: ['isFeatured', 'DESC'],
          ['name', 'ASC'],
          // Eliminado ordenamiento por sortOrder de sizes porque no existe la columna
          [{ model: ProductSize, as: 'sizes' }, 'priceModifier', 'ASC'] 
        ]
      })
      
      res.json(products)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al obtener productos' })
    }
  }

  static getProductById = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const product = await Product.findOne({
        where: { id, isActive: true },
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
            // Eliminados: 'mlSize', 'sortOrder'
            attributes: ['id', 'name', 'priceModifier']
          },
          {
            model: ProductCustomization,
            as: 'customizations',
            required: false,
            include: [{
              model: CustomizationCategory,
              as: 'customizationCategory',
              where: { isActive: true },
              required: false,
              include: [{
                model: CustomizationOption,
                as: 'options',
                where: { isActive: true },
                required: false
              }]
            }]
          }
        ],
        order: [
          // Eliminado sortOrder de sizes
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

  static getAdminProducts = async (req: Request, res: Response) => {
    const { isActive, categoryId } = req.query
    
    try {
      const where: any = {}
      
      if (isActive !== undefined) where.isActive = isActive === 'true'
      if (categoryId) where.categoryId = categoryId
      
      const products = await Product.findAll({
        where,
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
      console.error(error)
      res.status(500).json({ error: 'Error al obtener productos' })
    }
  }

  // ✅ CREAR PRODUCTO 
  static createProduct = async (req: Request, res: Response) => {
    // Quitamos isFeatured del body
    const { name, description, basePrice, stock, categoryId } = req.body
    
    try {
      if (!req.file) {
        res.status(400).json({ error: 'La imagen es obligatoria' })
        return
      }
      
      const category = await Category.findOne({
        where: { id: categoryId, isActive: true }
      })
      
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada o inactiva' })
        return
      }
      
      const existingProduct = await Product.findOne({
        where: { 
          name: name.trim(), 
          categoryId 
        }
      })
      
      if (existingProduct) {
        res.status(409).json({ error: 'Ya existe un producto con ese nombre en esta categoría' })
        return
      }
      
      if (basePrice < 0) {
        res.status(400).json({ error: 'El precio no puede ser negativo' })
        return
      }
      
      if (stock < 0) {
        res.status(400).json({ error: 'El stock no puede ser negativo' })
        return
      }
      
      const imageResult = await uploadImage(req.file, 'inkari/products')
      
      const product = await Product.create({
        name: name.trim(),
        // subtitle: subtitle?.trim(), // Ojo: Product.ts tampoco tiene subtitle en la definición que pasaste, si da error quítalo
        description: description?.trim(),
        basePrice,
        stock,
        image: imageResult.url,
        categoryId,
        // Eliminado: isFeatured
      })
      
      res.status(201).json({ 
        message: 'Producto creado exitosamente', 
        product 
      })
    } catch (error: any) {
      console.error(error)
      
      if (req.file && error.message !== 'La imagen es obligatoria') {
        try {
          const publicId = extractPublicId(error.imageUrl || '')
          if (publicId) await deleteImage(publicId)
        } catch (cleanupError) {
          console.error('Error al limpiar imagen:', cleanupError)
        }
      }
      
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(409).json({ error: 'Ya existe un producto con ese nombre en esta categoría' })
        return
      }
      
      if (error.name === 'SequelizeValidationError') {
        res.status(400).json({ error: error.errors[0].message })
        return
      }
      
      res.status(500).json({ error: 'Error al crear producto' })
    }
  }

  // ✅ ACTUALIZAR PRODUCTO
  static updateProduct = async (req: Request, res: Response) => {
    const { id } = req.params
    // Quitamos isFeatured del body
    const { name, subtitle, description, basePrice, stock, categoryId, isActive } = req.body
    
    try {
      const product = await Product.findByPk(id)
      
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      if (categoryId && categoryId !== product.categoryId) {
        const category = await Category.findOne({
          where: { id: categoryId, isActive: true }
        })
        
        if (!category) {
          res.status(404).json({ error: 'Categoría no encontrada o inactiva' })
          return
        }
      }
      
      if (name && name.trim() !== product.name) {
        const targetCategoryId = categoryId || product.categoryId
        const existingProduct = await Product.findOne({
          where: { 
            name: name.trim(), 
            categoryId: targetCategoryId
          }
        })
        
        if (existingProduct && existingProduct.id !== product.id) {
          res.status(409).json({ error: 'Ya existe un producto con ese nombre en esta categoría' })
          return
        }
      }
      
      if (basePrice !== undefined && basePrice < 0) {
        res.status(400).json({ error: 'El precio no puede ser negativo' })
        return
      }
      
      if (stock !== undefined && stock < 0) {
        res.status(400).json({ error: 'El stock no puede ser negativo' })
        return
      }
      
      let newImageUrl = product.image
      
      if (req.file) {
        if (product.image) {
          const oldPublicId = extractPublicId(product.image)
          if (oldPublicId) {
            try {
              await deleteImage(oldPublicId)
            } catch (deleteError) {
              console.error('Error al eliminar imagen anterior:', deleteError)
            }
          }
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
      product.isActive = isActive ?? product.isActive
      // Eliminado: product.isFeatured
      
      await product.save()
      
      res.json({ message: 'Producto actualizado', product })
    } catch (error) {
      console.error(error)
      
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(409).json({ error: 'Ya existe un producto con ese nombre en esta categoría' })
        return
      }
      
      res.status(500).json({ error: 'Error al actualizar producto' })
    }
  }

  static updateStock = async (req: Request, res: Response) => {
    const { id } = req.params
    const { stock } = req.body
    
    try {
      const product = await Product.findByPk(id)
      
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      if (stock < 0) {
        res.status(400).json({ error: 'El stock no puede ser negativo' })
        return
      }
      
      product.stock = stock
      await product.save()
      
      res.json({ message: 'Stock actualizado', product })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al actualizar stock' })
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

  static hardDeleteProduct = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const product = await Product.findByPk(id)
      
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      if (product.image) {
        const publicId = extractPublicId(product.image)
        if (publicId) {
          try {
            await deleteImage(publicId)
          } catch (deleteError) {
            console.error('Error al eliminar imagen de Cloudinary:', deleteError)
          }
        }
      }
      
      await product.destroy()
      
      res.json({ message: 'Producto e imagen eliminados permanentemente' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar producto' })
    }
  }
}