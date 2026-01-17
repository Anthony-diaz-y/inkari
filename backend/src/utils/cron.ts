import cron from 'node-cron';
import { Op } from 'sequelize';
import { Order } from '../models';

// Esta tarea se ejecuta todos los días a las 00:00 (medianoche)
export const initCronJobs = () => {
	cron.schedule('0 0 * * *', async () => {
		console.log('🧹 Iniciando limpieza de órdenes pendientes...');

		try {
			// Definimos el límite: 24 horas atrás
			const dateLimit = new Date();
			dateLimit.setHours(dateLimit.getHours() - 24);

			// Buscamos órdenes que sigan 'pendiente' y sean antiguas
			const deletedCount = await Order.destroy({
				where: {
					status: 'pendiente',
					isPaid: false,
					createdAt: {
						[Op.lt]: dateLimit,
					},
				},
			});

			console.log(`Limpieza completada: Se eliminaron ${deletedCount} órdenes antiguas.`);
		} catch (error) {
			console.error('Error en el cron de limpieza:', error);
		}
	});
};
