import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany, AllowNull } from "sequelize-typescript";
import User from "../auth/User";
import OrderItem from "./OrderItem";
@Table({ tableName: 'orders' } as any)
class Order extends Model {
  @ForeignKey(() => User)
  @Column(DataType.INTEGER)
  declare userId: number;
  
  // Un identificador único corto (ej: "ORD-9921") para que el cliente lo identifique rápido
  @AllowNull(false)
  @Column({
    type: DataType.STRING(20),
    unique: true
  })
  declare orderNumber: string

  @AllowNull(false)
  @Column({
    type: DataType.ENUM('pendiente', 'pagado', 'preparando', 'en_camino', 'entregado', 'cancelado'),
    defaultValue: 'pendiente'
  })
  declare status: string

  // --- LÓGICA DE PRECIOS SIMPLIFICADA ---

  @AllowNull(false)
  @Column({
    type: DataType.DECIMAL(10, 2)
  })
  declare subtotal: number // Suma de productos

  @Column({
    type: DataType.STRING(50)
  })
  declare couponCode: string // Ej: "INKARI2025"

  @Column({
    type: DataType.DECIMAL(10, 2),
    defaultValue: 0
  })
  declare discountAmount: number // Cuánto se descontó

  @AllowNull(false)
  @Column({
    type: DataType.DECIMAL(10, 2)
  })
  declare total: number // (Subtotal - Descuento) -> Lo que cobra Stripe

  // --- DATOS DE ENVÍO Y CONTACTO ---

  @AllowNull(false)
  @Column({
    type: DataType.TEXT // Texto largo para poner: "Av. Larco 123, Miraflores, Ref: Frente al parque"
  })
  declare deliveryAddress: string

  @AllowNull(false)
  @Column({
    type: DataType.STRING(20) // CRUCIAL para tu integración con WhatsApp
  })
  declare contactPhone: string 

  @Column({
    type: DataType.TEXT
  })
  declare notes: string // "Tocar timbre fuerte", "Dejar en portería"

  // --- PAGO (STRIPE) ---
  
  @Column({
    type: DataType.STRING(100)
  })
  declare paymentIntentId: string // El ID que te devuelve Stripe

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false
  })
  declare isPaid: boolean

  // RELACIÓN 1: Pertenece a Usuario
  @BelongsTo(() => User)
  declare user: User;
  // RELACIÓN 2: Tiene muchos OrderItems
  @HasMany(() => OrderItem)
  declare items?: OrderItem[]
}

export default Order