import cron from 'node-cron';
import { Op } from 'sequelize';
import { Order } from '../models';
import colors from 'colors';

export const initCronJobs = () => {
	// Cada hora se ejecuta
	cron.schedule('0 */1 * * *', async () => {
		console.log(colors.cyan(`[CRON] Revisando órdenes pendientes para limpiar...`));

		try {
			// Límite: Órdenes creadas hace más de 24 horas
			const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

			const deletedCount = await Order.destroy({
				where: {
					status: 'pendiente',
					isPaid: false, // Doble seguridad
					createdAt: { [Op.lt]: oneDayAgo },
				},
			});

			if (deletedCount > 0) {
				console.log(colors.red.bold(`[CRON] Limpieza completada: Se eliminaron ${deletedCount} órdenes antiguas.`));
			} else {
				console.log(colors.gray(`[CRON] No hay órdenes pendientes antiguas para eliminar.`));
			}
		} catch (error) {
			console.error(colors.red('Error en el cron de limpieza:'), error);
		}
	});
};
