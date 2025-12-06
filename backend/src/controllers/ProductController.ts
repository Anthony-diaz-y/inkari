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
    const { categoryId, featured } = req.query
    
    try {
      const where: any = { isActive: true }
      
      if (categoryId) where.categoryId = categoryId
      if (featured === 'true') where.isFeatured = true
      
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
            attributes: ['id', 'name', 'priceModifier', 'mlSize', 'sortOrder']
          }
        ],
        order: [
          ['isFeatured', 'DESC'],
          ['name', 'ASC'],
          [{ model: ProductSize, as: 'sizes' }, 'sortOrder', 'ASC']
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
            attributes: ['id', 'name', 'priceModifier', 'mlSize', 'sortOrder']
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
          [{ model: ProductSize, as: 'sizes' }, 'sortOrder', 'ASC'],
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

  // ✅ CREAR PRODUCTO CON IMAGEN OBLIGATORIA
  static createProduct = async (req: Request, res: Response) => {
    const { name, subtitle, description, basePrice, stock, categoryId, isFeatured } = req.body
    
    try {
      // ✅ Validar que se subió una imagen
      if (!req.file) {
        res.status(400).json({ error: 'La imagen es obligatoria' })
        return
      }
      
      // Verificar que la categoría existe y está activa
      const category = await Category.findOne({
        where: { id: categoryId, isActive: true }
      })
      
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada o inactiva' })
        return
      }
      
      // Verificar que no exista un producto con el mismo nombre en esa categoría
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
      
      // Validar precio y stock
      if (basePrice < 0) {
        res.status(400).json({ error: 'El precio no puede ser negativo' })
        return
      }
      
      if (stock < 0) {
        res.status(400).json({ error: 'El stock no puede ser negativo' })
        return
      }
      
      // ✅ Subir imagen a Cloudinary
      const imageResult = await uploadImage(req.file, 'inkari/products')
      
      // Crear producto con la URL de la imagen
      const product = await Product.create({
        name: name.trim(),
        subtitle: subtitle?.trim(),
        description: description?.trim(),
        basePrice,
        stock,
        image: imageResult.url, // ✅ URL de Cloudinary
        categoryId,
        isFeatured: isFeatured === 'true' || isFeatured === true
      })
      
      res.status(201).json({ 
        message: 'Producto creado exitosamente', 
        product 
      })
    } catch (error) {
      console.error(error)
      
      // Si hubo error después de subir la imagen, intentar eliminarla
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

  // ✅ ACTUALIZAR PRODUCTO (con opción de cambiar imagen)
  static updateProduct = async (req: Request, res: Response) => {
    const { id } = req.params
    const { name, subtitle, description, basePrice, stock, categoryId, isActive, isFeatured } = req.body
    
    try {
      const product = await Product.findByPk(id)
      
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      // Si se cambia la categoría, verificar que existe
      if (categoryId && categoryId !== product.categoryId) {
        const category = await Category.findOne({
          where: { id: categoryId, isActive: true }
        })
        
        if (!category) {
          res.status(404).json({ error: 'Categoría no encontrada o inactiva' })
          return
        }
      }
      
      // Si se cambia el nombre, verificar duplicados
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
      
      // Validar precios y stock
      if (basePrice !== undefined && basePrice < 0) {
        res.status(400).json({ error: 'El precio no puede ser negativo' })
        return
      }
      
      if (stock !== undefined && stock < 0) {
        res.status(400).json({ error: 'El stock no puede ser negativo' })
        return
      }
      
      // ✅ Si hay nueva imagen, subir y eliminar la anterior
      let newImageUrl = product.image
      
      if (req.file) {
        // Eliminar imagen anterior de Cloudinary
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
        
        // Subir nueva imagen
        const imageResult = await uploadImage(req.file, 'inkari/products')
        newImageUrl = imageResult.url
      }
      
      // Actualizar producto
      product.name = name ? name.trim() : product.name
      product.description = description ? description.trim() : product.description
      product.basePrice = basePrice ?? product.basePrice
      product.stock = stock ?? product.stock
      product.image = newImageUrl
      product.categoryId = categoryId ?? product.categoryId
      product.isActive = isActive ?? product.isActive
      
      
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

  // ✅ SOFT DELETE (mantiene la imagen)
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

  // ✅ HARD DELETE (elimina imagen también)
  static hardDeleteProduct = async (req: Request, res: Response) => {
    const { id } = req.params
    
    try {
      const product = await Product.findByPk(id)
      
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' })
        return
      }
      
      // ✅ Eliminar imagen de Cloudinary
      if (product.image) {
        const publicId = extractPublicId(product.image)
        if (publicId) {
          try {
            await deleteImage(publicId)
            console.log(`Imagen eliminada de Cloudinary: ${publicId}`)
          } catch (deleteError) {
            console.error('Error al eliminar imagen de Cloudinary:', deleteError)
            // Continuar con la eliminación del producto aunque falle la imagen
          }
        }
      }
      
      // Eliminar producto de la BD
      await product.destroy()
      
      res.json({ message: 'Producto e imagen eliminados permanentemente' })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Error al eliminar producto' })
    }
  }
}