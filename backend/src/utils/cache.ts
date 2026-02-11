import NodeCache from 'node-cache';

// stdTTL: 600 (10 minutos), checkperiod: 120 (revisa claves expiradas cada 2 min)
export const reportCache = new NodeCache({
	stdTTL: 600,
	checkperiod: 120,
});
