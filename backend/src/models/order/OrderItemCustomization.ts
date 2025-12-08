import { AllowNull, Column, DataType, ForeignKey, Model, Table, BelongsTo } from "sequelize-typescript";
import OrderItem from "./OrderItem";
import CustomizationOption from "../product/CustomizationOption"; // 👈 1. IMPORTAR

@Table({ tableName: 'order_item_customizations' } as any)
class OrderItemCustomization extends Model {
  @ForeignKey(() => OrderItem)
  @AllowNull(false)
  @Column(DataType.INTEGER)
  declare orderItemId: number;

  // Necesaria para que funcione el @HasMany de CustomizationOption
  @ForeignKey(() => CustomizationOption)
  @AllowNull(true) // Puede ser null si borras la opción del menú en el futuro
  @Column(DataType.INTEGER)
  declare customizationOptionId: number; 

  // Snapshot del nombre (Para el ticket)
  @AllowNull(false)
  @Column(DataType.STRING(100))
  declare optionName: string; 

  // Snapshot del precio (Para contabilidad)
  @AllowNull(false)
  @Column(DataType.DECIMAL(10, 2))
  declare price: number; 

  // Relaciones
  @BelongsTo(() => OrderItem) 
  declare orderItem: OrderItem;

  //AGREGAR LA RELACIÓN INVERSA
  @BelongsTo(() => CustomizationOption)
  declare customizationOption: CustomizationOption;
}

export default OrderItemCustomization;