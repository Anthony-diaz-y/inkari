export const getTrend = (growth: number) => {
	if (growth > 0) return { trend: 'up', color: 'text-green-600', bg: 'bg-green-50' };
	if (growth < 0) return { trend: 'down', color: 'text-red-600', bg: 'bg-red-50' };
	return { trend: 'stable', color: 'text-blue-600', bg: 'bg-blue-50' };
};
