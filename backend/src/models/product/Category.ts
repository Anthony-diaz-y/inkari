import { AllowNull, Column, DataType, Model, Table, HasMany } from "sequelize-typescript";
import Product from "./Product";

@Table({ tableName: 'categories' } as any)
class Category extends Model {
  @AllowNull(false)
  @Column({
    type: DataType.STRING(100),
    unique: true
  })
  declare name: string

  @Column({
    type: DataType.TEXT
  })
  declare description: string

  @Column({
    type: DataType.STRING(255)
  })
  declare image: string

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true
  })
  declare isActive: boolean

  // Relaciones 
  //un producto pertenece a una categoría
  @HasMany(() => Product)
  declare products: Product[];
}

export default Category