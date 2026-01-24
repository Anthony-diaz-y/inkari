import { Request, Response } from 'express';
import {
  Product,
  Category,
  ProductSize,
  Size,
  ProductCustomization,
  CustomizationCategory,
  CustomizationOption,
} from '../models';

export class PublicController {
  /**
   * Obtener todos los productos activos con personalizaciones
   * GET /api/products
   */
  static getAllProducts = async (req: Request, res: Response) => {
    const { categoryId } = req.query;

    try {
      const where: any = { isActive: true };
      if (categoryId) where.categoryId = categoryId;

      const products = await Product.findAll({
        where,
        include: [
          {
            model: Category,
            as: 'category',
            where: { isActive: true },
            attributes: ['id', 'name', 'description'],
          },
          {
            model: ProductSize,
            as: 'sizes',
            where: { isActive: true },
            required: false,
            attributes: ['id', 'sizeId', 'priceModifier', 'isActive'],
            include: [
              {
                model: Size,
                as: 'size',
                attributes: ['id', 'name', 'description', 'volume'],
              },
            ],
          },
          {
            model: ProductCustomization,
            as: 'customizations',
            required: false,
            attributes: ['id', 'customizationCategoryId', 'isRequired', 'sortOrder'],
            include: [
              {
                model: CustomizationCategory,
                as: 'customizationCategory',
                where: { isActive: true },
                required: false,
                attributes: ['id', 'name', 'description', 'selectionType', 'maxSelections', 'minSelections', 'isRequired'],
                include: [
                  {
                    model: CustomizationOption,
                    as: 'options',
                    where: { isActive: true },
                    required: false,
                    attributes: ['id', 'name', 'description', 'priceModifier', 'sortOrder'],
                  },
                ],
              },
            ],
          },
        ],
        order: [
          ['name', 'ASC'],
          [{ model: ProductSize, as: 'sizes' }, 'priceModifier', 'ASC'],
          [{ model: ProductCustomization, as: 'customizations' }, 'sortOrder', 'ASC'],
          [
            { model: ProductCustomization, as: 'customizations' },
            { model: CustomizationCategory, as: 'customizationCategory' },
            { model: CustomizationOption, as: 'options' },
            'sortOrder',
            'ASC',
          ],
        ],
      });

      // Formatear respuesta con displayPrice
      const formattedProducts = products.map((product) => {
        const json = product.toJSON() as any;
        return {
          ...json,
          sizes: json.sizes?.map((size: any) => ({
            ...size,
            displayPrice:
              Number(size.priceModifier) === 0
                ? 'Base'
                : `+S/ ${Number(size.priceModifier).toFixed(2)}`,
          })),
          customizations: json.customizations
            ?.filter((c: any) => c.customizationCategory) // Filtrar nulls
            .map((custom: any) => ({
              ...custom,
              customizationCategory: {
                ...custom.customizationCategory,
                options: custom.customizationCategory.options?.map((opt: any) => ({
                  ...opt,
                  isIncluded: Number(opt.priceModifier) === 0,
                  displayPrice:
                    Number(opt.priceModifier) === 0
                      ? 'Incluido'
                      : `+S/ ${Number(opt.priceModifier).toFixed(2)}`,
                })),
              },
            })),
        };
      });

      res.json(formattedProducts);
    } catch (error) {
      console.error('Error en getAllProducts:', error);
      res.status(500).json({ error: 'Error al obtener productos' });
    }
  };

  /**
   * Obtener un producto por ID con personalizaciones
   * GET /api/products/:id
   */
  static getProductById = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const product = await Product.findOne({
        where: { id, isActive: true },
        include: [
          {
            model: Category,
            as: 'category',
            where: { isActive: true },
            attributes: ['id', 'name', 'description'],
          },
          {
            model: ProductSize,
            as: 'sizes',
            where: { isActive: true },
            required: false,
            attributes: ['id', 'sizeId', 'priceModifier'],
            include: [
              {
                model: Size,
                as: 'size',
                attributes: ['id', 'name', 'description', 'volume'],
              },
            ],
          },
          {
            model: ProductCustomization,
            as: 'customizations',
            required: false,
            attributes: ['id', 'customizationCategoryId', 'isRequired', 'sortOrder'],
            include: [
              {
                model: CustomizationCategory,
                as: 'customizationCategory',
                where: { isActive: true },
                required: false,
                attributes: ['id', 'name', 'description', 'selectionType', 'maxSelections', 'minSelections', 'isRequired'],
                include: [
                  {
                    model: CustomizationOption,
                    as: 'options',
                    where: { isActive: true },
                    required: false,
                    attributes: ['id', 'name', 'description', 'priceModifier', 'sortOrder'],
                  },
                ],
              },
            ],
          },
        ],
        order: [
          [{ model: ProductSize, as: 'sizes' }, 'priceModifier', 'ASC'],
          [{ model: ProductCustomization, as: 'customizations' }, 'sortOrder', 'ASC'],
          [
            { model: ProductCustomization, as: 'customizations' },
            { model: CustomizationCategory, as: 'customizationCategory' },
            { model: CustomizationOption, as: 'options' },
            'sortOrder',
            'ASC',
          ],
        ],
      });

      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' });
        return;
      }

      // Formatear respuesta
      const json = product.toJSON() as any;
      const formatted = {
        ...json,
        sizes: json.sizes?.map((size: any) => ({
          ...size,
          displayPrice:
            Number(size.priceModifier) === 0 ? 'Base' : `+S/ ${Number(size.priceModifier).toFixed(2)}`,
        })),
        customizations: json.customizations
          ?.filter((c: any) => c.customizationCategory)
          .map((custom: any) => ({
            ...custom,
            customizationCategory: {
              ...custom.customizationCategory,
              options: custom.customizationCategory.options?.map((opt: any) => ({
                ...opt,
                isIncluded: Number(opt.priceModifier) === 0,
                displayPrice:
                  Number(opt.priceModifier) === 0
                    ? 'Incluido'
                    : `+S/ ${Number(opt.priceModifier).toFixed(2)}`,
              })),
            },
          })),
      };

      res.json(formatted);
    } catch (error) {
      console.error('Error en getProductById:', error);
      res.status(500).json({ error: 'Error al obtener producto' });
    }
  };

  /**
   * Obtener productos populares
   * GET /api/products/popular
   */
  static getPopularProducts = async (req: Request, res: Response) => {
    try {
      // Reutilizar la lógica del ProductController pero solo productos activos
      const products = await Product.findAll({
        where: { isActive: true },
        limit: 5,
        include: [
          {
            model: Category,
            as: 'category',
            where: { isActive: true },
          },
          {
            model: ProductSize,
            as: 'sizes',
            where: { isActive: true },
            required: false,
            include: [
              {
                model: Size,
                as: 'size',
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
                where: { isActive: true },
                required: false,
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
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      res.json(products);
    } catch (error) {
      console.error('Error en getPopularProducts:', error);
      res.status(500).json({ error: 'Error al obtener productos populares' });
    }
  };
  static getAllCategories = async (req: Request, res: Response) => {
		try {
			const categories = await Category.findAll({
				where: { isActive: true },
				attributes: ['id', 'name', 'description', 'image'],
				order: [['name', 'ASC']],
			});
			res.json(categories);
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Error al obtener categorías' });
		}
	};
}
