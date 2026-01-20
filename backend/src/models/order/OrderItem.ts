import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany, AllowNull, Default } from 'sequelize-typescript';
import Order from './Order';
import Product from '../product/Product';
import ProductSize from '../product/ProductSize';
import OrderItemCustomization from './OrderItemCustomization';

@Table({ tableName: 'order_items' } as any)
class OrderItem extends Model {
	@ForeignKey(() => Order)
	@Column(DataType.INTEGER)
	declare orderId: number;

	@ForeignKey(() => Product)
	@Column(DataType.INTEGER)
	declare productId: number;

	@ForeignKey(() => ProductSize)
	@Column(DataType.INTEGER)
	declare sizeId: number;

	// --- PRECIOS INDIVIDUALES (Snapshot) ---

	@AllowNull(false)
	@Column({
		type: DataType.DECIMAL(10, 2),
	})
	declare unitPrice: number; // Precio base del producto + Precio del tamaño

	@AllowNull(false)
	@Column({
		type: DataType.DECIMAL(10, 2),
	})
	declare subtotal: number; // (unitPrice * quantity) + personalizaciones

	// --- INFORMACIÓN VISUAL ---
	// Guardamos los nombres por si borras el producto de la DB, el historial queda vivo.
	@AllowNull(false)
	@Column({
		type: DataType.STRING(150),
	})
	declare productName: string;

	// @AllowNull(false)
	@Column({
		type: DataType.STRING(50),
	})
	declare sizeName: string; // "Grande (16oz)"

	@AllowNull(false)
	@Default(1) // Por defecto 1 unidad
	@Column({
		type: DataType.INTEGER,
	})
	declare quantity: number;

	// RELACIONES (Hacia arriba)
	@BelongsTo(() => Order)
	declare order: Order;

	@BelongsTo(() => Product)
	declare product: Product;

	@BelongsTo(() => ProductSize)
	declare size: ProductSize;

	// RELACIÓN (Hacia abajo: Sus extras)
	@HasMany(() => OrderItemCustomization)
	declare customizations: OrderItemCustomization[];
}

export default OrderItem;
