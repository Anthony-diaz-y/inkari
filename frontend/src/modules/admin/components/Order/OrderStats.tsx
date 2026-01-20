import { cn } from '@/shared/lib/utils';
import { animate, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';

const Counter = ({ value, isCurrency = false }: { value: number; isCurrency?: boolean }) => {
	const nodeRef = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const node = nodeRef.current;
		if (!node) return;

		const controls = animate(0, value, {
			duration: 1,
			ease: 'easeOut',
			onUpdate(value) {
				node.textContent = isCurrency
					? `S/ ${value.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`
					: Math.round(value).toString();
			},
		});

		return () => controls.stop();
	}, [value]);

	return <span ref={nodeRef} />;
};

export const OrderStats = ({ stats }: { stats: any }) => {
	if (!stats) return null;

	const statistics = [
		{
			label: 'Total Órdenes',
			value: stats.totalOrders,
			color: 'bg-[#F2EDE3]',
			text: 'text-[#342419]',
			sub: 'text-[#857162]',
		},
		{ label: 'Pagados', value: stats.totalPaid, color: 'bg-green-50', text: 'text-green-700', sub: 'text-green-600/80' },
		{ label: 'Reembolsos', value: stats.totalRefunds, color: 'bg-red-50', text: 'text-red-700', sub: 'text-red-600/80' },
		{
			label: 'Ventas Netas',
			value: Number(stats.netSales),
			color: 'bg-[#FBF9F4]',
			text: 'text-[#342419]',
			sub: 'text-[#857162]',
			isPrice: true,
		},
	];

	return (
		<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
			{statistics.map((stat, i) => (
				<motion.div
					key={i}
					initial={{ opacity: 0, scale: 0.9 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ delay: i * 0.1 }}
					whileHover={{ y: -5 }}
					className={cn(
						'text-center p-4 rounded-xl border border-[#e1ceb2]/50 shadow-sm transition-shadow hover:shadow-md',
						stat.color,
					)}
				>
					<p className={cn('text-2xl font-black', stat.text)}>
						<Counter value={stat.value} isCurrency={stat.isPrice} />
					</p>
					<p className={cn('text-[10px] font-semibold uppercase tracking-widest mt-1', stat.sub)}>{stat.label}</p>
				</motion.div>
			))}
		</div>
	);
};
