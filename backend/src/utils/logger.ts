import ActivityLog from '../models/admin/ActivityLog';

export type ActivityType =
	| 'NUEVA_ORDEN'
	| 'PAGO_RECIBIDO'
	| 'PRODUCTO_CREADO'
	| 'PRODUCTO_ACTUALIZADO'
	| 'PRODUCTO_ELIMINADO'
	| 'STOCK_AGOTADO'
	| 'NUEVO_USUARIO'
	| 'ORDEN_ACTUALIZADA'
	| 'ORDEN_CANCELADA'
	| 'ORDEN_REEMBOLSADA'
	| 'ORDEN_RESTOCKEADA'
	| 'ROL_CREADO'
	| 'ROL_ELIMINADO'
	| 'ROL_ACTUALIZADO'
	| 'CUPON_CREADO'
	| 'CUPON_AGOTADO'
	| 'CUPON_ACTUALIZADO'
	| 'CUPON_ELIMINADO'
	| 'CUPON_DESACTIVADO'
	| 'IA_REFRESH_MANUAL'
	| 'IA_AUTO_GENERATED'
	| 'CATEGORIA_CREADA'
	| 'CATEGORIA_ACTUALIZADA'
	| 'CATEGORIA_ELIMINADA'
	| 'CATEGORIA_DESACTIVADA'
	| 'PRIME_SUSCRIPCION'
	| 'PRIME_CANCELACION'
	| 'CONFIGURACION_ACTUALIZADA';
export const logActivity = async (type: ActivityType, description: string, userId?: number) => {
	try {
		await ActivityLog.create({ type, description, userId });
	} catch (error) {
		console.error('Error al registrar actividad:', error);
	}
};
