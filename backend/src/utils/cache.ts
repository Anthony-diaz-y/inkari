import NodeCache from 'node-cache';

// stdTTL: 600 (10 minutos), checkperiod: 120 (revisa claves expiradas cada 2 min)
export const reportCache = new NodeCache({
	stdTTL: 600,
	checkperiod: 120,
});

export const clearProductCache = (productId?: number | string, categoryId?: number) => {
	reportCache.del('report_products_all');
	reportCache.del('products_all');
	reportCache.del('admin_products_list');
	reportCache.del('popular_products_top3');
	if (categoryId) reportCache.del(`products_cat_${categoryId}`);

	if (productId) {
		reportCache.del(`product_detail_${productId}`);
	}

	const keys = reportCache.keys();
	const dashboardKeys = keys.filter((k) => k.startsWith('dashboard_stats_'));
	dashboardKeys.forEach((k) => reportCache.del(k));
};
