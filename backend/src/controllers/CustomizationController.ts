import { Request, Response } from 'express';
import { Op } from 'sequelize';
import {
  CustomizationCategory,
  CustomizationOption,
  ProductCustomization,
  Product,
  Size,
  ProductSize,
  Category
} from '../models';
// import { logActivity } from '../utils/logger';

export class CustomizationController {
  // ===== MÉTODOS PARA CLIENTES =====
  /**
 * Obtener categorías de personalización ACTIVAS para clientes
 * GET /api/customizations/categories (sin /admin)
 */
static getActiveCustomizationCategories = async (req: Request, res: Response) => {
  try {
    const categories = await CustomizationCategory.findAll({
      where: { isActive: true },  // Solo categorías activas
      include: [
        {
          model: CustomizationOption,
          as: 'options',
          where: { isActive: true },  // Solo opciones activas
          required: false,
        },
      ],
      order: [
        ['sortOrder', 'ASC'],
        [{ model: CustomizationOption, as: 'options' }, 'sortOrder', 'ASC'],
      ],
    });

    // Agregar displayPrice para el cliente
    const categoriesWithDisplay = categories.map((cat) => {
      const json = cat.toJSON() as any;
      return {
        ...json,
        options: json.options?.map((opt: any) => ({
          ...opt,
          isIncluded: Number(opt.priceModifier) === 0,
          displayPrice:
            Number(opt.priceModifier) === 0
              ? 'Incluido'
              : `+S/ ${Number(opt.priceModifier).toFixed(2)}`,
        })),
      };
    });

    res.json(categoriesWithDisplay);
  } catch (error) {
    console.error('Error en getActiveCustomizationCategories:', error);
    res.status(500).json({ error: 'Error al obtener personalizaciones' });
  }
};

/**
 * Obtener personalizaciones activas de un producto específico (para clientes)
 * GET /api/products/:productId/customizations
 */
static getActiveProductCustomizations = async (req: Request, res: Response) => {
  const { productId } = req.params;

  try {
    const customizations = await ProductCustomization.findAll({
      where: { productId },
      include: [
        {
          model: CustomizationCategory,
          as: 'customizationCategory',
          where: { isActive: true },  // Solo categorías activas
          required: true,
          include: [
            {
              model: CustomizationOption,
              as: 'options',
              where: { isActive: true },  // Solo opciones activas
              required: false,
            },
          ],
        },
      ],
      order: [
        ['sortOrder', 'ASC'],
        [
          { model: CustomizationCategory, as: 'customizationCategory' },
          { model: CustomizationOption, as: 'options' },
          'sortOrder',
          'ASC',
        ],
      ],
    });

    // Agregar displayPrice
    const customizationsWithDisplay = customizations.map((cust) => {
      const json = cust.toJSON() as any;
      return {
        ...json,
        customizationCategory: {
          ...json.customizationCategory,
          options: json.customizationCategory.options?.map((opt: any) => ({
            ...opt,
            isIncluded: Number(opt.priceModifier) === 0,
            displayPrice:
              Number(opt.priceModifier) === 0
                ? 'Incluido'
                : `+S/ ${Number(opt.priceModifier).toFixed(2)}`,
          })),
        },
      };
    });

    res.json(customizationsWithDisplay);
  } catch (error) {
    console.error('Error en getActiveProductCustomizations:', error);
    res.status(500).json({ error: 'Error al obtener personalizaciones del producto' });
  }
};


  // ===== CATEGORÍAS DE PERSONALIZACIÓN =====

  /**
   * Obtener todas las categorías de personalización (ADMIN - incluye activas e inactivas)
   * GET /api/admin/customizations/categories
   */
  static getAllCustomizationCategories = async (req: Request, res: Response) => {
    try {
      const categories = await CustomizationCategory.findAll({
        include: [
          {
            model: CustomizationOption,
            as: 'options',
            required: false,
          },
        ],
        order: [
          ['isActive', 'DESC'], // Activas primero
          ['sortOrder', 'ASC'],
          ['createdAt', 'DESC'],
          [{ model: CustomizationOption, as: 'options' }, 'sortOrder', 'ASC'],
        ],
      });

      // Agregar conteo de opciones activas e inactivas
      const categoriesWithStats = categories.map((cat) => {
        const json = cat.toJSON() as any;
        const activeCount = json.options?.filter((opt: any) => opt.isActive).length || 0;
        const inactiveCount = (json.options?.length || 0) - activeCount;
        return {
          ...json,
          optionsCount: json.options?.length || 0,
          activeOptionsCount: activeCount,
          inactiveOptionsCount: inactiveCount,
        };
      });

      res.json(categoriesWithStats);
    } catch (error) {
      console.error('Error en getAllCustomizationCategories:', error);
      res.status(500).json({ error: 'Error al obtener categorías' });
    }
  };

  /**
   * Crear categoría de personalización
   * POST /api/admin/customizations/categories
   */
  static createCustomizationCategory = async (req: Request, res: Response) => {
    const {
      name,
      description,
      selectionType, // 'single' o 'multiple'
      maxSelections,
      minSelections,
      isRequired,
      sortOrder,
    } = req.body;

    try {
      // Validaciones
      if (!name || !selectionType) {
        res.status(400).json({ error: 'Nombre y tipo de selección son obligatorios' });
        return;
      }

      if (selectionType === 'single' && minSelections !== undefined && minSelections > 1) {
        res.status(400).json({ error: 'Para selección única, el mínimo solo puede ser 0 o 1' });
        return;
      }

      if (selectionType === 'multiple' && maxSelections && maxSelections < 1) {
        res.status(400).json({ error: 'El máximo de selecciones debe ser al menos 1' });
        return;
      }

      if (minSelections && minSelections < 0) {
        res.status(400).json({ error: 'El mínimo de selecciones no puede ser negativo' });
        return;
      }

      const category = await CustomizationCategory.create({
        name: name.trim(),
        description: description?.trim(),
        selectionType,
        maxSelections: selectionType === 'multiple' ? maxSelections : null,
        minSelections: minSelections ?? 0, // Puede ser 0 o 1 en single, 0+ en multiple
        isRequired: isRequired || false,
        sortOrder: sortOrder || 0,
        isActive: true,
      });

      // await logActivity(
      //   'CATEGORIA_PERSONALIZACIÓN_CREADA',
      //   `Categoría creada: ${category.name} (${selectionType})`,
      //   req.user?.id
      // );

      res.status(201).json({
        message: 'Categoría de personalización creada',
        category,
      });
    } catch (error: any) {
      console.error('Error en createCustomizationCategory:', error);
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });
      } else {
        res.status(500).json({ error: 'Error al crear categoría' });
      }
    }
  };

  /**
   * Obtener categoría por ID
   * GET /api/admin/customizations/categories/:id
   */
  static getCustomizationCategoryById = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const category = await CustomizationCategory.findByPk(id, {
        include: [
          {
            model: CustomizationOption,
            as: 'options',
            order: [['sortOrder', 'ASC']],
          },
        ],
      });

      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' });
        return;
      }

      res.json(category);
    } catch (error) {
      console.error('Error en getCustomizationCategoryById:', error);
      res.status(500).json({ error: 'Error al obtener categoría' });
    }
  };

  /**
   * Actualizar categoría de personalización
   * PUT /api/admin/customizations/categories/:id
   */
  static updateCustomizationCategory = async (req: Request, res: Response) => {
    const { id } = req.params;
    const {
      name,
      description,
      selectionType,
      maxSelections,
      minSelections,
      isRequired,
      sortOrder,
      isActive,
    } = req.body;

    // LOG: Ver qué datos llegan
    
    try {
      const category = await CustomizationCategory.findByPk(id);

      if (!category) {
        
        res.status(404).json({ error: 'Categoría no encontrada' });
        return;
      }
      
      // Determinar el selectionType final (nuevo o actual)
      const finalSelectionType = selectionType || category.selectionType;

      // Validaciones
      if (finalSelectionType === 'single' && minSelections !== undefined && minSelections > 1) {
        res.status(400).json({ error: 'Para selección única, el mínimo solo puede ser 0 o 1' });
        return;
      }

      if (finalSelectionType === 'multiple' && maxSelections !== undefined && maxSelections !== null && maxSelections < 1) {
        res.status(400).json({ error: 'El máximo de selecciones debe ser al menos 1' });
        return;
      }

      const updateData = {
        name: name?.trim() || category.name,
        description: description?.trim() || category.description,
        selectionType: finalSelectionType,
        maxSelections:
          finalSelectionType === 'multiple' ? (maxSelections ?? category.maxSelections) : null,
        minSelections: minSelections !== undefined ? minSelections : category.minSelections,
        isRequired: isRequired !== undefined ? isRequired : category.isRequired,
        sortOrder: sortOrder !== undefined ? sortOrder : category.sortOrder,
        isActive: isActive !== undefined ? isActive : category.isActive,
      };
      await category.update(updateData);
      // await logActivity(
      //   'CATEGORIA_PERSONALIZACIÓN_ACTUALIZADA',
      //   `Categoría actualizada: ${category.name}`,
      //   req.user?.id
      // );

      res.json({ message: 'Categoría actualizada', category });
    } catch (error: any) {
      console.error('❌ BACKEND UPDATE - Error:', error);
      
      // Si es un error de validación de Sequelize
      if (error.name === 'SequelizeValidationError') {
        console.error('❌ BACKEND UPDATE - Errores de validación:', error.errors);
        const validationErrors = error.errors.map((e: any) => ({
          field: e.path,
          message: e.message,
          value: e.value
        }));
        res.status(400).json({ 
          error: 'Error de validación',
          errors: validationErrors 
        });
        return;
      }
      
      res.status(500).json({ error: 'Error al actualizar categoría' });
    }
  };

  /**
   * Eliminar categoría de personalización (soft delete - solo desactiva)
   * DELETE /api/admin/customizations/categories/:id
   */
  static deleteCustomizationCategory = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const category = await CustomizationCategory.findByPk(id, {
        include: [
          {
            model: ProductCustomization,
            as: 'productCustomizations',
          },
        ],
      });

      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' });
        return;
      }

      // Verificar si está siendo usada por algún producto
      const productCount = category.productCustomizations?.length || 0;
      if (productCount > 0) {
        res.status(400).json({
          error: `No se puede eliminar. Esta categoría está siendo usada por ${productCount} producto(s). Desvincula primero.`,
          productCount,
        });
        return;
      }

      // Soft delete - desactivar
      category.isActive = false;
      await category.save();

      res.json({ message: 'Categoría desactivada', category });
    } catch (error) {
      console.error('Error en deleteCustomizationCategory:', error);
      res.status(500).json({ error: 'Error al eliminar categoría' });
    }
  };

  /**
   * Desactivar/Reactivar categoría de personalización
   * PATCH /api/admin/customizations/categories/:id/toggle-status
   */
  static toggleCustomizationCategoryStatus = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const category = await CustomizationCategory.findByPk(id, {
        include: [
          {
            model: ProductCustomization,
            as: 'productCustomizations',
          },
        ],
      });

      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' });
        return;
      }

      // Si está activa y queremos desactivarla, verificar que no esté siendo usada
      if (category.isActive) {
        const productCount = category.productCustomizations?.length || 0;
        if (productCount > 0) {
          res.status(400).json({
            error: `No se puede desactivar. Esta categoría está siendo usada por ${productCount} producto(s).`,
            productCount,
          });
          return;
        }
      }

      category.isActive = !category.isActive;
      await category.save();

      res.json({
        message: `Categoría ${category.isActive ? 'activada' : 'desactivada'}`,
        category,
      });
    } catch (error) {
      console.error('Error en toggleCustomizationCategoryStatus:', error);
      res.status(500).json({ error: 'Error al cambiar estado de categoría' });
    }
  };

  // ===== OPCIONES DE PERSONALIZACIÓN =====

  /**
   * Obtener opciones de una categoría (ADMIN - activas e inactivas)
   * GET /api/admin/customizations/categories/:categoryId/options
   */
  static getOptionsByCategory = async (req: Request, res: Response) => {
    const { categoryId } = req.params;

    try {
      const options = await CustomizationOption.findAll({
        where: {
          categoryId: categoryId,
        },
        order: [
          ['isActive', 'DESC'], // Activas primero
          ['sortOrder', 'ASC'],
        ],
      });

      // Agregar información de si es "Incluido"
      const optionsWithDisplay = options.map((opt) => {
        const json = opt.toJSON() as any;
        return {
          ...json,
          isIncluded: Number(opt.priceModifier) === 0,
          displayPrice:
            Number(opt.priceModifier) === 0
              ? 'Incluido'
              : `+S/ ${Number(opt.priceModifier).toFixed(2)}`,
        };
      });

      res.json(optionsWithDisplay);
    } catch (error) {
      console.error('Error en getOptionsByCategory:', error);
      res.status(500).json({ error: 'Error al obtener opciones' });
    }
  };

  /**
   * Crear opción de personalización
   * POST /api/admin/customizations/categories/:categoryId/options
   */
  static createCustomizationOption = async (req: Request, res: Response) => {
    const { categoryId } = req.params;
    const { name, description, priceModifier, sortOrder } = req.body;

    try {
      // Verificar que la categoría existe
      const category = await CustomizationCategory.findByPk(categoryId);
      if (!category) {
        res.status(404).json({ error: 'Categoría no encontrada' });
        return;
      }

      // Validaciones
      if (!name) {
        res.status(400).json({ error: 'El nombre es obligatorio' });
        return;
      }

      if (priceModifier !== undefined && priceModifier < 0) {
        res.status(400).json({ error: 'El precio no puede ser negativo' });
        return;
      }

      const option = await CustomizationOption.create({
         categoryId: parseInt(categoryId),
        name: name.trim(),
        description: description?.trim(),
        priceModifier: priceModifier || 0,
        sortOrder: sortOrder || 0,
        isActive: true,
      });

      // await logActivity(
      //   'OPCION_PERSONALIZACIÓN_CREADA',
      //   `Opción creada: ${option.name} en ${category.name}`,
      //   req.user?.id
      // );

      const optionJson = option.toJSON() as any;
      const response = {
        message: 'Opción creada exitosamente',
        option: {
          ...optionJson,
          isIncluded: Number(option.priceModifier) === 0,
          displayPrice:
            Number(option.priceModifier) === 0
              ? 'Incluido'
              : `+S/ ${Number(option.priceModifier).toFixed(2)}`,
        },
      };

      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error en createCustomizationOption:', error);
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(409).json({ error: 'Ya existe una opción con ese nombre en esta categoría' });
      } else {
        res.status(500).json({ error: 'Error al crear opción' });
      }
    }
  };

  /**
   * Actualizar opción de personalización
   * PUT /api/admin/customizations/options/:id
   */
  static updateCustomizationOption = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, description, priceModifier, sortOrder, isActive } = req.body;

    try {
      const option = await CustomizationOption.findByPk(id);

      if (!option) {
        res.status(404).json({ error: 'Opción no encontrada' });
        return;
      }

      // Validaciones
      if (priceModifier !== undefined && priceModifier < 0) {
        res.status(400).json({ error: 'El precio no puede ser negativo' });
        return;
      }

      await option.update({
        name: name?.trim() || option.name,
        description: description?.trim() || option.description,
        priceModifier: priceModifier ?? option.priceModifier,
        sortOrder: sortOrder ?? option.sortOrder,
        isActive: isActive !== undefined ? isActive : option.isActive,
      });

      // await logActivity(
      //   'OPCION_PERSONALIZACIÓN_ACTUALIZADA',
      //   `Opción actualizada: ${option.name}`,
      //   req.user?.id
      // );

      res.json({ message: 'Opción actualizada', option });
    } catch (error) {
      console.error('Error en updateCustomizationOption:', error);
      res.status(500).json({ error: 'Error al actualizar opción' });
    }
  };

  /**
   * Eliminar opción de personalización (soft delete - solo desactiva)
   * DELETE /api/admin/customizations/options/:id
   */
  static deleteCustomizationOption = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const option = await CustomizationOption.findByPk(id);

      if (!option) {
        res.status(404).json({ error: 'Opción no encontrada' });
        return;
      }

      // Soft delete - desactivar
      option.isActive = false;
      await option.save();

      res.json({ message: 'Opción desactivada', option });
    } catch (error) {
      console.error('Error en deleteCustomizationOption:', error);
      res.status(500).json({ error: 'Error al eliminar opción' });
    }
  };

  /**
   * Desactivar/Reactivar opción de personalización
   * PATCH /api/admin/customizations/options/:id/toggle-status
   */
  static toggleCustomizationOptionStatus = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const option = await CustomizationOption.findByPk(id);

      if (!option) {
        res.status(404).json({ error: 'Opción no encontrada' });
        return;
      }

      option.isActive = !option.isActive;
      await option.save();

      const json = option.toJSON() as any;
      const response = {
        message: `Opción ${option.isActive ? 'activada' : 'desactivada'}`,
        option: {
          ...json,
          isIncluded: Number(option.priceModifier) === 0,
          displayPrice:
            Number(option.priceModifier) === 0
              ? 'Incluido'
              : `+S/ ${Number(option.priceModifier).toFixed(2)}`,
        },
      };

      res.json(response);
    } catch (error) {
      console.error('Error en toggleCustomizationOptionStatus:', error);
      res.status(500).json({ error: 'Error al cambiar estado de opción' });
    }
  };

  // ===== VINCULAR PERSONALIZACIONES A PRODUCTOS =====

  /**
   * Obtener personalizaciones de un producto
   * GET /api/admin/products/:productId/customizations
   */
  static getProductCustomizations = async (req: Request, res: Response) => {
    const { productId } = req.params;

    try {
      const customizations = await ProductCustomization.findAll({
        where: { productId },
        include: [
          {
            model: CustomizationCategory,
            as: 'customizationCategory',
            include: [
              {
                model: CustomizationOption,
                as: 'options',
                where: { isActive: true },
                required: false,
              },
            ],
          },
        ],
        order: [
          ['sortOrder', 'ASC'],
          [
            { model: CustomizationCategory, as: 'customizationCategory' },
            { model: CustomizationOption, as: 'options' },
            'sortOrder',
            'ASC',
          ],
        ],
      });

      res.json(customizations);
    } catch (error) {
      console.error('Error en getProductCustomizations:', error);
      res.status(500).json({ error: 'Error al obtener personalizaciones' });
    }
  };

  /**
   * Vincular categoría de personalización a producto
   * POST /api/admin/products/:productId/customizations
   */
  static addCustomizationToProduct = async (req: Request, res: Response) => {
    const { productId } = req.params;
    const { customizationCategoryId, isRequired, sortOrder } = req.body;

    try {
      // Verificar que el producto existe
      const product = await Product.findByPk(productId);
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' });
        return;
      }

      // Verificar que la categoría existe
      const category = await CustomizationCategory.findByPk(customizationCategoryId);
      if (!category) {
        res.status(404).json({ error: 'Categoría de personalización no encontrada' });
        return;
      }

      // Verificar que no esté ya vinculada
      const exists = await ProductCustomization.findOne({
        where: { productId, customizationCategoryId },
      });

      if (exists) {
        res.status(400).json({ error: 'Esta personalización ya está vinculada al producto' });
        return;
      }

      const customization = await ProductCustomization.create({
        productId: parseInt(productId),
        customizationCategoryId,
        isRequired: isRequired || false,
        sortOrder: sortOrder || 0,
      });

      // await logActivity(
      //   'PERSONALIZACIÓN_VINCULADA',
      //   `Personalización ${category.name} vinculada a producto ${product.name}`,
      //   req.user?.id
      // );

      res.status(201).json({ message: 'Personalización vinculada', customization });
    } catch (error) {
      console.error('Error en addCustomizationToProduct:', error);
      res.status(500).json({ error: 'Error al vincular personalización' });
    }
  };

  /**
   * Actualizar vinculación de personalización
   * PUT /api/admin/products/customizations/:id
   */
  static updateProductCustomization = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { isRequired, sortOrder } = req.body;

    try {
      const customization = await ProductCustomization.findByPk(id);

      if (!customization) {
        res.status(404).json({ error: 'Vinculación no encontrada' });
        return;
      }

      await customization.update({
        isRequired: isRequired ?? customization.isRequired,
        sortOrder: sortOrder ?? customization.sortOrder,
      });

      res.json({ message: 'Vinculación actualizada', customization });
    } catch (error) {
      console.error('Error en updateProductCustomization:', error);
      res.status(500).json({ error: 'Error al actualizar vinculación' });
    }
  };

  /**
   * Desvincular personalización de producto
   * DELETE /api/admin/products/customizations/:id
   */
  static removeCustomizationFromProduct = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const customization = await ProductCustomization.findByPk(id);

      if (!customization) {
        res.status(404).json({ error: 'Vinculación no encontrada' });
        return;
      }

      await customization.destroy();

      // await logActivity(
      //   'PERSONALIZACIÓN_DESVINCULADA',
      //   `Personalización desvinculada de producto`,
      //   req.user?.id
      // );

      res.json({ message: 'Personalización desvinculada' });
    } catch (error) {
      console.error('Error en removeCustomizationFromProduct:', error);
      res.status(500).json({ error: 'Error al desvincular personalización' });
    }
  };
  
  /**
 * Vincular personalizaciones a MÚLTIPLES productos
 * POST /api/admin/customizations/bulk-assign
 */
static bulkAssignCustomizations = async (req: Request, res: Response) => {
  const { productIds, sizeIds, customizationCategoryIds } = req.body;

  try {
    // Validaciones
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      res.status(400).json({ error: 'Debes seleccionar al menos un producto' });
      return;
    }

    if (
      (!sizeIds || sizeIds.length === 0) &&
      (!customizationCategoryIds || customizationCategoryIds.length === 0)
    ) {
      res.status(400).json({
        error: 'Debes seleccionar al menos un tamaño o una categoría de personalización',
      });
      return;
    }

    const results = {
      sizesAdded: 0,
      customizationsAdded: 0,
      errors: [] as string[],
    };

    // Vincular tamaños a productos
    if (sizeIds && sizeIds.length > 0) {
      for (const productId of productIds) {
        const product = await Product.findByPk(productId);
        if (!product) {
          results.errors.push(`Producto ID ${productId} no encontrado`);
          continue;
        }

        for (const sizeId of sizeIds) {
          const size = await Size.findByPk(sizeId);
          if (!size) {
            results.errors.push(`Tamaño ID ${sizeId} no encontrado`);
            continue;
          }

          // Verificar si ya existe
          const existing = await ProductSize.findOne({
            where: { productId, sizeId },
          });

          if (!existing) {
            await ProductSize.create({
              productId,
              sizeId,
              priceModifier: size.basePriceModifier || 0,
              isActive: true,
            });
            results.sizesAdded++;
          }
        }
      }
    }

    // Vincular personalizaciones a productos
    if (customizationCategoryIds && customizationCategoryIds.length > 0) {
      for (const productId of productIds) {
        const product = await Product.findByPk(productId);
        if (!product) continue;

        for (const categoryId of customizationCategoryIds) {
          const category = await CustomizationCategory.findByPk(categoryId);
          if (!category) {
            results.errors.push(`Categoría ID ${categoryId} no encontrada`);
            continue;
          }

          // Verificar si ya existe
          const existing = await ProductCustomization.findOne({
            where: { productId, customizationCategoryId: categoryId },
          });

          if (!existing) {
            await ProductCustomization.create({
              productId,
              customizationCategoryId: categoryId,
              isRequired: category.isRequired,
              sortOrder: 0,
            });
            results.customizationsAdded++;
          }
        }
      }
    }

    res.status(201).json({
      message: 'Personalización masiva completada',
      results: {
        productsProcessed: productIds.length,
        sizesAdded: results.sizesAdded,
        customizationsAdded: results.customizationsAdded,
        errors: results.errors,
      },
    });
  } catch (error) {
    console.error('Error en bulkAssignCustomizations:', error);
    res.status(500).json({ error: 'Error al asignar personalizaciones' });
  }
};

/**
 * Obtener producto por ID con sus opciones de personalización (para clientes)
 * GET /api/products/:productId/customize
 */
static getProductWithCustomizationOptions = async (req: Request, res: Response) => {
  const { productId } = req.params;

  try {
    const product = await Product.findOne({
      where: { id: productId, isActive: true },
      attributes: ['id', 'name', 'description', 'basePrice', 'image'],
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name'],
        },
        // Tamaños disponibles
        {
          model: ProductSize,
          as: 'sizes',
          where: { isActive: true },
          required: false,
          include: [
            {
              model: Size,
              as: 'size',
              attributes: ['id', 'name', 'volume'],
            },
          ],
        },
        // Categorías de personalización con sus opciones
        {
          model: ProductCustomization,
          as: 'customizations',
          required: false,
          include: [
            {
              model: CustomizationCategory,
              as: 'customizationCategory',
              where: { isActive: true },
              required: true,
              attributes: ['id', 'name', 'description', 'selectionType', 'maxSelections', 'minSelections', 'isRequired'],
              include: [
                {
                  model: CustomizationOption,
                  as: 'options',
                  where: { isActive: true },
                  required: false,
                  attributes: ['id', 'name', 'description', 'priceModifier'],
                },
              ],
            },
          ],
        },
      ],
    });

    if (!product) {
      res.status(404).json({ error: 'Producto no encontrado' });
      return;
    }

    const json = product.toJSON() as any;

    // Formatear para el cliente
    const response = {
      ...json,
      price: json.basePrice,
      isCustomizable: (json.sizes?.length > 0 || json.customizations?.length > 0),
      
      // Tamaños con precio display
      sizes: json.sizes?.map((ps: any) => ({
        id: ps.id,
        sizeId: ps.size?.id,
        name: ps.size?.name,
        volume: ps.size?.volume,
        priceModifier: Number(ps.priceModifier || 0),
        displayPrice: Number(ps.priceModifier || 0) === 0 
          ? 'Incluido' 
          : `+S/ ${Number(ps.priceModifier).toFixed(2)}`,
      })) || [],

      // Categorías de personalización con opciones formateadas
      customizations: json.customizations?.map((pc: any) => ({
        id: pc.id,
        category: {
          id: pc.customizationCategory?.id,
          name: pc.customizationCategory?.name,
          description: pc.customizationCategory?.description,
          selectionType: pc.customizationCategory?.selectionType,
          maxSelections: pc.customizationCategory?.maxSelections,
          minSelections: pc.customizationCategory?.minSelections,
          isRequired: pc.customizationCategory?.isRequired,
        },
        options: pc.customizationCategory?.options?.map((opt: any) => ({
          id: opt.id,
          name: opt.name,
          description: opt.description,
          priceModifier: Number(opt.priceModifier || 0),
          isIncluded: Number(opt.priceModifier || 0) === 0,
          displayPrice: Number(opt.priceModifier || 0) === 0 
            ? 'Incluido' 
            : `+S/ ${Number(opt.priceModifier).toFixed(2)}`,
        })) || [],
      })) || [],
    };

    res.json(response);
  } catch (error) {
    console.error('Error en getProductWithCustomizationOptions:', error);
    res.status(500).json({ error: 'Error al obtener producto' });
  }
};


/**
 * Obtener productos personalizables con sus configuraciones
 * GET /api/admin/customizations/products
 */
static getCustomizableProducts = async (req: Request, res: Response) => {
  const { search } = req.query;

  try {
    const where: any = {};

    if (search) {
      where.name = {
        [Op.iLike]: `%${search}%`,
      };
    }

    const products = await Product.findAll({
      where,
      attributes: ['id', 'name', 'basePrice', 'image', 'isActive'], // ← Agregar basePrice aquí
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name'],
        },
        {
          model: ProductSize,
          as: 'sizes',
          required: false,
          include: [
            {
              model: Size,
              as: 'size',
              attributes: ['id', 'name', 'volume'],
            },
          ],
        },
        {
          model: ProductCustomization,
          as: 'customizations',
          required: false,
          include: [
            {
              model: CustomizationCategory,
              as: 'customizationCategory',
              attributes: ['id', 'name'],
            },
          ],
        },
      ],
      order: [['name', 'ASC']],
    });

    // Formatear respuesta
    const formattedProducts = products.map((product) => {
      const json = product.toJSON() as any;
      return {
        ...json,
        price: json.basePrice || json.price || 0, // ← Mapear basePrice a price
        sizesCount: json.sizes?.length || 0,
        customizationsCount: json.customizations?.length || 0,
      };
    });

    res.json(formattedProducts);
  } catch (error) {
    console.error('Error en getCustomizableProducts:', error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
};

// Eliminar TODA la configuración de personalización de un producto
// DELETE /api/admin/products/:productId/remove-all-customizations
static async removeAllCustomizationsFromProduct(req: Request, res: Response) {
  const { productId } = req.params;

  try {
    const product = await Product.findByPk(productId);
    
    if (!product) {
      res.status(404).json({ error: "Producto no encontrado" });
      return;
    }

    // Eliminar TODOS los tamaños vinculados
    const deletedSizes = await ProductSize.destroy({
      where: { productId: productId },
    });

    // Eliminar TODAS las categorías de personalización vinculadas
    const deletedCustomizations = await ProductCustomization.destroy({
      where: { productId: productId },
    });

    res.json({ 
      success: true,
      message: "Personalización eliminada completamente del producto",
      deletedSizes,
      deletedCustomizations
    });
  } catch (error) {
    console.error("Error en removeAllCustomizationsFromProduct:", error);
    res.status(500).json({ error: "Error al eliminar personalización" });
  }
}

}