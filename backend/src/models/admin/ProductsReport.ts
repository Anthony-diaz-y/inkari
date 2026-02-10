import {
	Table,
	Column,
	Model,
	DataType,
	AllowNull,
	AutoIncrement,
	PrimaryKey,
	Unique,
	ForeignKey,
	BelongsTo,
} from 'sequelize-typescript';
import User from '../auth/User';

@Table({ tableName: 'products_reports', timestamps: true })
class ProductsReport extends Model {
	@PrimaryKey
	@AutoIncrement
	@Column(DataType.INTEGER)
	declare id: number;

	@AllowNull(false)
	@Unique
	@Column(DataType.STRING)
	declare reportNumber: string;

	@AllowNull(false)
	@Column(DataType.DECIMAL(10, 2))
	declare inventoryValue: number;

	@AllowNull(false)
	@Column(DataType.INTEGER)
	declare productCount: number;

	@ForeignKey(() => User)
	@AllowNull(false)
	@Column(DataType.INTEGER)
	declare userId: number;

	@BelongsTo(() => User)
	declare user: User;
}

export default ProductsReport;
