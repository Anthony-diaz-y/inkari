import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Product, Category } from '../models';

export class InventoryController {
  /**
   * Obtiene productos con stock bajo.
   * Se ha restablecido el umbral a 5 para producción.
   */
  static getLowStockProducts = async (req: Request, res: Response) => {
    try {
      // Umbral de stock crítico (productos con 2, 1 o 0 unidades)
      const LOW_STOCK_THRESHOLD = 5;

      const products = await Product.findAll({
        where: {
          stock: {
            [Op.lte]: LOW_STOCK_THRESHOLD
          },
          isActive: true 
        },
        include: [
          {
            model: Category,
            as: 'category', 
            attributes: ['id', 'name'],
            required: false 
          }
        ],
        attributes: ['id', 'name', 'stock'],
        order: [['stock', 'ASC']]
      });

      return res.status(200).json({
        success: true,
        products: products
      });

    } catch (error: any) {
      console.error('--- ERROR EN INVENTORY CONTROLLER ---');
      console.error(error.message);

      return res.status(500).json({ 
        success: false,
        error: 'Error al consultar el inventario',
        details: error.message 
      });
    }
  };
}