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

@Table({ tableName: 'sales_reports', timestamps: true })
class SalesReport extends Model {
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
	declare totalAmount: number;

	@AllowNull(false)
	@Column(DataType.INTEGER)
	declare orderCount: number;

	@ForeignKey(() => User)
	@AllowNull(false)
	@Column(DataType.INTEGER)
	declare userId: number;

	@BelongsTo(() => User)
	declare user: User;
}

export default SalesReport;
