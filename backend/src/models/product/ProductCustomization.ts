import { AllowNull, Column, DataType, ForeignKey, Model, Table, BelongsTo } from "sequelize-typescript";
import Product from "./Product";
import CustomizationCategory from "./CustomizationCategory";

// Tabla intermedia que define qué categorías de personalización
// están disponibles para cada producto
@Table({ tableName: 'product_customizations' } as any)
class ProductCustomization extends Model {
  @ForeignKey(() => Product)
  @AllowNull(false)
  @Column({
    type: DataType.INTEGER
  })
  declare productId: number

  @ForeignKey(() => CustomizationCategory)
  @AllowNull(false)
  @Column({
    type: DataType.INTEGER
  })
  declare customizationCategoryId: number

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false
  })
  declare isRequired: boolean // Si la personalización es obligatoria

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0
  })
  declare sortOrder: number

  @BelongsTo(() => Product) 
  declare product: Product;
  @BelongsTo(() => CustomizationCategory)
  declare customizationCategory?: CustomizationCategory;
}

export default ProductCustomization