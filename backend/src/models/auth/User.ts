import { Table, Column, Model, DataType, AllowNull, Unique, Default, HasMany, IsEmail } from 'sequelize-typescript';
import Order from '../order/Order'; // Importar el modelo
@Table({ tableName: 'users' } as any)
class User extends Model {
	@AllowNull(false)
	@Column({
		type: DataType.STRING(100),
	})
	declare name: string;

	@AllowNull(false)
	@Column({
		type: DataType.STRING(60),
	})
	declare password: string;

	@IsEmail
	@Unique({ name: 'email', msg: 'Este correo electrónico ya está registrado' })
	@AllowNull(false)
	@Column({
		type: DataType.STRING(65),
	})
	declare email: string;

	@Unique({ name: 'dni', msg: 'El DNI ya se encuentra registrado' })
	@Column({
		type: DataType.STRING(20),
		allowNull: true,
	})
	declare dni: string;

	@Unique({ name: 'phone', msg: 'Este número de teléfono ya está registrado' })
	@AllowNull(true) // <- cambio temporal
	@Column({
		type: DataType.STRING(20),
		allowNull: true,
	})
	declare phone?: string | null;

	// Token para confirmación / recuperación (opcional)
	@Column({
		type: DataType.STRING(6),
	})
	declare token: string;

	@Default(false)
	@Column({
		type: DataType.BOOLEAN,
	})
	declare confirmed: boolean;

	// Roles: admin, manager, customer, trabajar con roles admin, encargado y cliente
	@Default('cliente')
	@Column(DataType.ENUM('admin', 'encargado', 'cliente'))
	declare role: 'admin' | 'encargado' | 'cliente';

	// Estado del usuario, para poder desactivar o banear usuarios sin eliminar su información
	@Default('active')
	@Column(DataType.ENUM('active', 'inactive', 'banned'))
	declare status: 'active' | 'inactive' | 'banned';

	// Datos opcionales que el usuario podrá completar después
	@Column({
		type: DataType.INTEGER,
		allowNull: true,
	})
	declare birthYear?: number;

	@Column({
		type: DataType.STRING(200),
		allowNull: true,
	})
	declare address?: string;

	// --- CAMPOS DE FIDELIZACIÓN (KARIS) ---
	@Default(0)
	@Column(DataType.INTEGER)
	declare karis: number;

	// --- CAMPOS DE SUSCRIPCIÓN (STRIPE) ---
	@Unique(true)
	@Column(DataType.STRING)
	declare stripeCustomerId?: string;

	@Column(DataType.STRING)
	declare stripeSubscriptionId?: string;

	@Default(false)
	@Column(DataType.BOOLEAN)
	declare isPrime: boolean;

	@Column(DataType.DATE)
	declare primeValidUntil?: Date;

	@Default('none')
	@Column(DataType.ENUM('active', 'past_due', 'canceled', 'none'))
	declare subscriptionStatus: 'active' | 'past_due' | 'canceled' | 'none';

	//  RELACIÓN DECORADA
	@HasMany(() => Order)
	declare orders: Order[];
}

export default User;
