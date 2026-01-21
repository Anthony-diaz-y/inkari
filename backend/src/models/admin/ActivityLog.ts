import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import User from '../auth/User';

@Table({
	tableName: 'activity_logs',
	timestamps: true, // Esto nos da el 'createdAt' que usaremos para decir "hace 5 minutos"
})
export default class ActivityLog extends Model {
	@Column({
		type: DataType.ENUM(
			'NUEVA_ORDEN',
			'PAGO_RECIBIDO',
			'PRODUCTO_CREADO',
			'PRODUCTO_ACTUALIZADO',
			'PRODUCTO_ELIMINADO',
			'STOCK_AGOTADO',
			'NUEVO_USUARIO',
			'ORDEN_ACTUALIZADA',
			'ORDEN_CANCELADA',
			'ORDEN_REEMBOLSADA',
			'ORDEN_RESTOCKEADA',
			'ROL_CREADO',
			'ROL_ELIMINADO',
			'ROL_ACTUALIZADO',
			'CUPON_CREADO',
			'CUPON_AGOTADO',
			'CUPON_ACTUALIZADO',
			'CUPON_ELIMINADO',
			'CUPON_DESACTIVADO',
			'IA_AUTO_GENERATED',
			'IA_REFRESH_MANUAL',
			'CATEGORIA_CREADA',
			'CATEGORIA_ACTUALIZADA',
			'CATEGORIA_ELIMINADA',
			'CATEGORIA_DESACTIVADA',
			'PRIME_SUSCRIPCION',
			'PRIME_CANCELACION',
			'CONFIGURACION_ACTUALIZADA',
		),
		allowNull: false,
	})
	declare type: string;

	@Column({
		type: DataType.TEXT,
		allowNull: false,
	})
	declare description: string;

	@ForeignKey(() => User)
	@Column({
		type: DataType.INTEGER,
		allowNull: true, // null si es una acción del sistema o invitado
	})
	declare userId: number;

	@BelongsTo(() => User)
	declare user: User;
}
