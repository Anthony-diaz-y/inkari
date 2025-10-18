import { AllowNull, Column, DataType, Default, HasMany, Model, Table, Unique } from "sequelize-typescript";

@Table({
  tableName: 'users'
})

class User extends Model {
  @AllowNull(false)
  @Column({
    type: DataType.STRING(100)
  })
  declare name: string

  @AllowNull(false)
  @Column({
    type: DataType.STRING(60)
  })
  declare password: string

  @Unique(true)
  @AllowNull(false)
  @Column({
    type: DataType.STRING(65)
  })
  declare email: string

  @Column({
    type: DataType.STRING(6)
  })
  declare token: string

  @Default(false)
  @Column({
    type: DataType.BOOLEAN
  })
  declare confirmed: boolean

}

export default User