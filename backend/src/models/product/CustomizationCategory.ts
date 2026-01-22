import { Table, Column, Model, DataType, AllowNull, HasMany, Default } from "sequelize-typescript";
import CustomizationOption from "./CustomizationOption";
import ProductCustomization from "./ProductCustomization";

@Table({ tableName: 'customization_categories' } as any)
class CustomizationCategory extends Model {
  @AllowNull(false)
  @Column({
    type: DataType.STRING(100),
    unique: true
  })
  declare name: string; // "Tipo de Leche", "Endulzantes", "Extras", "Temperatura"

  @Column({
    type: DataType.TEXT
  })
  declare description: string;

  //Tipo de selección ('single' o 'multiple')
  @AllowNull(false)
  @Default('single')
  @Column({
    type: DataType.ENUM('single', 'multiple')
  })
  declare selectionType: 'single' | 'multiple';

  //Ahora puede ser null (solo para 'multiple')
  @Column({
    type: DataType.INTEGER,
    defaultValue: null
  })
  declare maxSelections: number | null;

  //Mínimo de selecciones (para validación)
  @Default(0)
  @Column({
    type: DataType.INTEGER,
    defaultValue: 0
  })
  declare minSelections: number;

  //Si la categoría es obligatoria
  @AllowNull(false)
  @Default(false)
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false
  })
  declare isRequired: boolean;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0
  })
  declare sortOrder: number;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true
  })
  declare isActive: boolean;

  // RELACIÓN 1: Tiene muchas opciones (Hijos)
  @HasMany(() => CustomizationOption)
  declare options: CustomizationOption[];

  // RELACIÓN 2: Se usa en muchos productos (Intermedia)
  @HasMany(() => ProductCustomization)
  declare productCustomizations: ProductCustomization[];
}

export default CustomizationCategory;
