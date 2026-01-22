import { Table, Column, Model, DataType, AllowNull, Default, HasMany } from 'sequelize-typescript';
import ProductSize from './ProductSize';

/**
 * Tamaños globales reutilizables para cualquier producto
 * Ejemplos: Pequeño, Mediano, Grande, Venti, Personal, Familiar
 */
@Table({ 
  tableName: 'sizes',
  timestamps: true 
})
class Size extends Model {
  @AllowNull(false)
  @Column({
    type: DataType.STRING(50),
    unique: true
  })
  declare name: string;

  @Column(DataType.TEXT)
  declare description: string;

  @Column({
    type: DataType.STRING(50)
  })
  declare volume: string; // Ej: "8 oz (237 ml)", "12 oz (355 ml)"

  @Default(0)
  @Column({
    type: DataType.DECIMAL(10, 2),
    validate: { min: 0 }
  })
  declare basePriceModifier: number; // Precio base sugerido

  @Default(0)
  @Column(DataType.INTEGER)
  declare sortOrder: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;

  // Relación: Un tamaño puede ser usado en muchos productos
  @HasMany(() => ProductSize)
  declare productSizes: ProductSize[];
}

export default Size;
