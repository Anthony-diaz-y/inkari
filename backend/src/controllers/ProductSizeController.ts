import { Request, Response } from 'express';
import { ProductSize, Product, Size } from '../models';

export class ProductSizeController {
  /**
   * Obtener tamaños de un producto con información del Size global
   * GET /api/admin/products/:productId/sizes
   */
  static getSizesByProduct = async (req: Request, res: Response) => {
    const { productId } = req.params;

    try {
      const sizes = await ProductSize.findAll({
        where: { productId },
        include: [
          {
            model: Size,
            as: 'size',
            attributes: ['id', 'name', 'description', 'volume', 'basePriceModifier'],
          },
        ],
        order: [[{ model: Size, as: 'size' }, 'sortOrder', 'ASC']],
      });

      res.json(sizes);
    } catch (error) {
      console.error('Error en getSizesByProduct:', error);
      res.status(500).json({ error: 'Error al obtener tamaños del producto' });
    }
  };

  /**
   * Vincular un tamaño global a un producto
   * POST /api/admin/products/:productId/sizes
   * Body: { sizeId: number, priceModifier?: number }
   */
  static createSize = async (req: Request, res: Response) => {
    const { productId } = req.params;
    const { sizeId, priceModifier } = req.body;

    try {
      // Verificar que el producto existe
      const product = await Product.findByPk(productId);
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' });
        return;
      }

      // Verificar que el tamaño global existe
      const size = await Size.findByPk(sizeId);
      if (!size) {
        res.status(404).json({ error: 'Tamaño no encontrado' });
        return;
      }

      // Verificar que no esté ya vinculado
      const existing = await ProductSize.findOne({
        where: { productId, sizeId },
      });

      if (existing) {
        res.status(409).json({ error: 'Este tamaño ya está vinculado a este producto' });
        return;
      }

      // Crear la vinculación
      const productSize = await ProductSize.create({
        productId,
        sizeId,
        priceModifier: priceModifier ?? size.basePriceModifier, // Usa el precio base si no se especifica
      });

      // Retornar con la información del tamaño
      const result = await ProductSize.findByPk(productSize.id, {
        include: [
          {
            model: Size,
            as: 'size',
            attributes: ['id', 'name', 'description', 'volume', 'basePriceModifier'],
          },
        ],
      });

      res.status(201).json({ 
        message: 'Tamaño vinculado al producto', 
        productSize: result 
      });
    } catch (error: any) {
      console.error('Error en createSize:', error);
      
      if (error.name === 'SequelizeUniqueConstraintError') {
        res.status(409).json({ error: 'Este tamaño ya está vinculado a este producto' });
      } else {
        res.status(500).json({ error: 'Error al vincular tamaño' });
      }
    }
  };

  /**
   * Actualizar precio de un tamaño específico de un producto
   * PUT /api/admin/products/sizes/:id
   */
  static updateSize = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { priceModifier, isActive } = req.body;

    try {
      const productSize = await ProductSize.findByPk(id, {
        include: [
          {
            model: Size,
            as: 'size',
          },
        ],
      });

      if (!productSize) {
        res.status(404).json({ error: 'Vinculación de tamaño no encontrada' });
        return;
      }

      // Solo actualizar campos permitidos (no el sizeId ni productId)
      productSize.priceModifier = priceModifier ?? productSize.priceModifier;
      productSize.isActive = isActive ?? productSize.isActive;

      await productSize.save();

      res.json({ 
        message: 'Precio del tamaño actualizado', 
        productSize 
      });
    } catch (error) {
      console.error('Error en updateSize:', error);
      res.status(500).json({ error: 'Error al actualizar tamaño' });
    }
  };

  /**
   * Desvincular un tamaño de un producto
   * DELETE /api/admin/products/sizes/:id
   */
  static deleteSize = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
      const productSize = await ProductSize.findByPk(id);

      if (!productSize) {
        res.status(404).json({ error: 'Vinculación de tamaño no encontrada' });
        return;
      }

      await productSize.destroy();

      res.json({ message: 'Tamaño desvinculado del producto' });
    } catch (error) {
      console.error('Error en deleteSize:', error);
      res.status(500).json({ error: 'Error al desvincular tamaño' });
    }
  };

  /**
   * Vincular múltiples tamaños a un producto de una vez
   * POST /api/admin/products/:productId/sizes/bulk
   * Body: { sizes: [{ sizeId: number, priceModifier?: number }] }
   */
  static bulkCreateSizes = async (req: Request, res: Response) => {
    const { productId } = req.params;
    const { sizes } = req.body;

    try {
      // Verificar que el producto existe
      const product = await Product.findByPk(productId);
      if (!product) {
        res.status(404).json({ error: 'Producto no encontrado' });
        return;
      }

      if (!Array.isArray(sizes) || sizes.length === 0) {
        res.status(400).json({ error: 'Debe proporcionar un array de tamaños' });
        return;
      }

      // Verificar que todos los tamaños existen
      const sizeIds = sizes.map((s: any) => s.sizeId);
      const validSizes = await Size.findAll({
        where: { id: sizeIds },
      });

      if (validSizes.length !== sizeIds.length) {
        res.status(404).json({ error: 'Uno o más tamaños no existen' });
        return;
      }

      // Crear las vinculaciones
      const productSizes = await Promise.all(
        sizes.map(async (sizeData: any) => {
          const size = validSizes.find((s) => s.id === sizeData.sizeId);
          
          // Verificar si ya existe
          const existing = await ProductSize.findOne({
            where: { productId, sizeId: sizeData.sizeId },
          });

          if (existing) {
            return null; // Skip duplicates
          }

          return ProductSize.create({
            productId,
            sizeId: sizeData.sizeId,
            priceModifier: sizeData.priceModifier ?? size!.basePriceModifier,
          });
        })
      );

      // Filtrar nulls (duplicados)
      const created = productSizes.filter((ps) => ps !== null);

      res.status(201).json({
        message: `${created.length} tamaño(s) vinculado(s) exitosamente`,
        productSizes: created,
      });
    } catch (error) {
      console.error('Error en bulkCreateSizes:', error);
      res.status(500).json({ error: 'Error al vincular tamaños' });
    }
  };

  /**
   * DEPRECATED: No se usa más porque ahora los tamaños son globales
   * El orden se define en la tabla 'sizes', no aquí
   */
  static updateSizesOrder = async (req: Request, res: Response) => {
    res.status(410).json({ 
      error: 'Esta función está deprecada. El orden se gestiona en la tabla de tamaños globales.' 
    });
  };
}
