import { Table, Column, Model, DataType, AllowNull, ForeignKey, BelongsTo, Default, HasMany } from "sequelize-typescript";
import CustomizationCategory from "./CustomizationCategory";
import OrderItemCustomization from "../order/OrderItemCustomization"; // 👈 IMPORTANTE: Asegúrate que la ruta sea correcta

@Table({ 
  tableName: 'customization_options',
  indexes: [
    {
      unique: true,
      fields: ['name', 'categoryId']
    }
  ]
})
class CustomizationOption extends Model {
  @ForeignKey(() => CustomizationCategory)
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare categoryId: number;

  // ✅ CAMBIO 1: Decorador para la relación "Pertenece a Categoría"
  // Antes tenías: declare category?: any
  @BelongsTo(() => CustomizationCategory)
  declare category: CustomizationCategory;

  @AllowNull(false)
  @Column(DataType.STRING(100))
  declare name: string;

  @Column(DataType.TEXT)
  declare description: string;

  @Default(0)
  @Column({
    type: DataType.DECIMAL(10, 2),
    validate: { min: 0 }
  })
  declare priceModifier: number;

  @Default(false)
  @Column(DataType.BOOLEAN)
  declare isDefault: boolean;

  @Default(0)
  @Column(DataType.INTEGER)
  declare sortOrder: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;

  //CAMBIO 2: Relación inversa "Se ha usado en muchas personalizaciones de orden"
  // Esto es vital para saber "cuántas veces vendí la opción de Almendras"
  @HasMany(() => OrderItemCustomization)
  declare orderItemCustomizations: OrderItemCustomization[];
}

export default CustomizationOption;