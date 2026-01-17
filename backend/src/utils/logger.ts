import ActivityLog from '../models/admin/ActivityLog';

export const logActivity = async (type: string, description: string, userId?: number) => {
	try {
		await ActivityLog.create({ type, description, userId });
	} catch (error) {
		console.error('Error al registrar actividad:', error);
	}
};
