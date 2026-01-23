import { AllowNull, Column, DataType, ForeignKey, Model, Table, BelongsTo } from 'sequelize-typescript';
import Product from './Product';
import Size from './Size';
/**
 * Tabla intermedia que vincula productos con tamaños
 * Permite personalizar el precio por producto
 */
@Table({ 
  tableName: 'product_sizes',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['productId', 'sizeId'] // Un producto no puede tener el mismo tamaño dos veces
    }
  ]
})
class ProductSize extends Model {
  @ForeignKey(() => Product)
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare productId: number;

  @ForeignKey(() => Size)
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare sizeId: number;

  // Precio específico para este producto-tamaño
  // Si es null, usa basePriceModifier del Size global
  @Column({
    type: DataType.DECIMAL(10, 2),
    defaultValue: 0
  })
  declare priceModifier: number;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true
  })
  declare isActive: boolean;

  // Relaciones
  @BelongsTo(() => Product)
  declare product: Product;

  @BelongsTo(() => Size)
  declare size: Size;
}

export default ProductSize;
