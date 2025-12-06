import { AllowNull, Column, DataType, ForeignKey, Model, Table, BelongsTo } from "sequelize-typescript";
import Product from "./Product";

@Table({ tableName: 'product_sizes' })
class ProductSize extends Model {
  @ForeignKey(() => Product)
  @AllowNull(false)
  @Column({
    type: DataType.INTEGER
  })
  declare productId: number;

  @AllowNull(false)
  @Column({
    type: DataType.STRING(50)
  })
  declare name: string;

  @AllowNull(false)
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
  // RELACIÓN 1: Pertenece a Producto
  @BelongsTo(() => Product) 
  declare product: Product;
}

export default ProductSize;
