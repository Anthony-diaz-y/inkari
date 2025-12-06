import { Table, Column, Model, DataType, AllowNull, HasMany, Default } from "sequelize-typescript";
import CustomizationOption from "./CustomizationOption";
import ProductCustomization from "./ProductCustomization";


@Table({ tableName: 'customization_categories' } as any)
class CustomizationCategory extends Model {
  @AllowNull(false)
  @Column({
    type: DataType.STRING(100),
    unique: true  // ✅ AGREGADO
  })
  declare name: string// "Tipo de Leche", "Endulzantes", "Extras", "Temperatura"

  @Column({
    type: DataType.TEXT
  })
  declare description: string

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false
  })
  declare allowMultiple: boolean // Si permite seleccionar múltiples opciones

  @Column({
    type: DataType.INTEGER,
    defaultValue: 1
  })
  declare maxSelections: number // Máximo de opciones seleccionables

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0
  })
  declare sortOrder: number

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true
  })
  declare isActive: boolean

  //RELACIÓN 1: Tiene muchas opciones (Hijos)
  @HasMany(() => CustomizationOption)
  declare options: CustomizationOption[];

  //RELACIÓN 2: Se usa en muchos productos (Intermedia)
  @HasMany(() => ProductCustomization)
  declare productCustomizations: ProductCustomization[];
}

export default CustomizationCategory