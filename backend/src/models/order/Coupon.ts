import { AllowNull, Column, DataType, Default, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'coupons', timestamps: true })
export default class Coupon extends Model {
	@Column({ type: DataType.STRING, unique: true, allowNull: false })
	declare code: string; // Ej: "INKARI10"

	@Column({ type: DataType.ENUM('percentage', 'fixed'), allowNull: false })
	declare type: string; // 'percentage' o 'fixed'

	@Column({
		type: DataType.DECIMAL(10, 2),
		get() {
			const value = this.getDataValue('value');
			return value ? parseFloat(value) : 0;
		},
		allowNull: false,
	})
	declare value: number; // 10.00 o 20.00

	@Default(0)
	@Column(DataType.DECIMAL(10, 2))
	declare minPurchaseAmount: number; // Ej: No funciona si no gastas al menos S/ 20

	@AllowNull(true)
	@Column(DataType.DECIMAL(10, 2))
	declare maxDiscountAmount: number; // Ej: 50% dto pero máximo descuenta S/ 15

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
