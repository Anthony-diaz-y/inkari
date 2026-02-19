import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany, AllowNull, Default } from 'sequelize-typescript';
import Category from './Category';
import ProductSize from './ProductSize';
import ProductCustomization from './ProductCustomization';
import OrderItem from '../order/OrderItem';
@Table({
	tableName: 'products',
	indexes: [
		{
			unique: true,
			fields: ['name', 'categoryId'], //Nombre único por categoría
		},
		{
			unique: true,
			fields: ['slug'], // Índice para lookup rápido por slug
		},
	],
} as any)
class Product extends Model {
	@AllowNull(false)
	@Column({
		type: DataType.STRING(150),
	})
	declare name: string;

	@Column(DataType.TEXT)
	declare description: string;

	@AllowNull(false)
	@Column({
		type: DataType.DECIMAL(10, 2),
		validate: {
			min: 0, // Precio mínimo 0
		},
	})
	declare basePrice: number;

	@AllowNull(false)
	@Column({
		type: DataType.INTEGER,
		defaultValue: 0,
		validate: {
			min: 0, //Stock mínimo 0
		},
	})
	declare stock: number;

	@Column({
		type: DataType.STRING(255),
	})
	declare image: string;

	@Column({
		type: DataType.BOOLEAN,
		defaultValue: true,
	})
	declare isActive: boolean;

	@Column({
		type: DataType.STRING(200),
		allowNull: true,
	})
	declare slug: string;

	@ForeignKey(() => Category)
	@Column(DataType.INTEGER)
	declare categoryId: number;

	//RELACIÓN 1: Pertenece a Categoría
	//una categoría tiene muchos productos
	@BelongsTo(() => Category)
	declare category: Category;

	@HasMany(() => OrderItem)
	declare orderItems: OrderItem[];

	//RELACIÓN 2: Tiene Tamaños
	@HasMany(() => ProductSize)
	declare sizes?: ProductSize[];

	//RELACIÓN 3: Tiene Configuraciones de Personalización
	@HasMany(() => ProductCustomization)
	declare customizations: ProductCustomization[];
}

export default Product;
