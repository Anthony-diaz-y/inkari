import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'coupons', timestamps: true })
export default class Coupon extends Model {
	@Column({ type: DataType.STRING, unique: true, allowNull: false })
	declare code: string; // Ej: "INKARI10"

	@Column({ type: DataType.ENUM('percentage', 'fixed'), allowNull: false })
	declare type: string; // 'percentage' o 'fixed'

	@Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
	declare value: number; // 10.00 o 20.00

	@Column({
		type: DataType.INTEGER,
		allowNull: true, // null significa usos ilimitados
	})
	declare usageLimit: number;

	@Column({
		type: DataType.INTEGER,
		defaultValue: 0,
	})
	declare usedCount: number;

	@Column({ type: DataType.DATE, allowNull: true })
	declare expirationDate: Date;

	@Column({ type: DataType.BOOLEAN, defaultValue: true })
	declare isActive: boolean;
}
