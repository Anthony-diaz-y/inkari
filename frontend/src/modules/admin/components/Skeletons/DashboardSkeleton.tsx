import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
	hideHeader?: boolean;
}

export const DashboardSkeleton = ({ hideHeader }: Props) => {
	const heights = ['60%', '40%', '80%', '50%', '70%', '30%', '90%', '45%', '65%', '55%', '75%', '35%'];

	return (
		<div className="space-y-6 animate-pulse">
			{!hideHeader && (
				<>
					{/* 1. Page Title & Action Buttons */}
					<div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
						<div className="flex flex-col gap-5">
							<div className="relative">
								<h2 className="text-4xl font-black text-[#2D1F14] tracking-tighter uppercase leading-none">Dashboard</h2>
								<div className="flex items-center gap-2 mt-2">
									<span className="h-1 w-8 bg-[#B76B39] rounded-full" />
									<p className="text-xs font-semibold text-[#8B6C5B] uppercase tracking-widest opacity-80">
										Vista general de tu negocio
									</p>
								</div>
							</div>

							<div className="flex items-center gap-3">
								{/* Botón Reporte */}
								<div className="flex items-center gap-3 px-5 py-2.5 bg-white/50 border-2 border-[#E1CEB2] rounded-2xl">
									<Skeleton className="h-3.5 w-3.5 bg-[#E1CEB2]/40 rounded" />
									<Skeleton className="h-3 w-32 bg-[#E1CEB2]/30" />
								</div>
								{/* Contador Órdenes */}
								<div className="hidden sm:flex flex-col gap-1">
									<Skeleton className="h-3 w-16 bg-[#B76B39]/20" />
									<Skeleton className="h-2 w-24 bg-[#8B6C5B]/20" />
								</div>
							</div>
						</div>

						{/* Botón AI */}
						<div className="bg-[#1A1A1A] px-6 py-3 rounded-2xl flex items-center gap-3 self-start md:self-center">
							<Skeleton className="h-5 w-5 rounded-full bg-orange-400/20" />
							<div className="space-y-1">
								<Skeleton className="h-2 w-12 bg-orange-400/30" />
								<Skeleton className="h-3 w-24 bg-white/20" />
							</div>
						</div>
					</div>

					{/* 2. Barra de Filtros */}
					<div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-2xl border border-[#E1CEB2] shadow-sm mb-8">
						<div className="flex items-center gap-2 px-3 border-r border-[#F2EDE3]">
							<Skeleton className="h-4 w-4 rounded-full bg-[#B76B39]/30" />
							<Skeleton className="h-4 w-24 bg-[#E1CEB2]/40" />
						</div>
						<div className="flex items-center gap-4 px-3">
							<Skeleton className="h-4 w-4 rounded-full bg-[#B76B39]/30" />
							<Skeleton className="h-4 w-20 bg-[#E1CEB2]/40" />
							<Skeleton className="h-4 w-28 bg-[#E1CEB2]/40" />
						</div>
					</div>
				</>
			)}
			{/* 1. KPI Cards Skeleton (Imitando tus KpiCards) */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
				{[1, 2, 3, 4].map((i) => (
					<Card key={i} className="p-6 border-[#E1CEB2]/40 bg-white/50 shadow-sm">
						<div className="space-y-3">
							<div className="flex justify-between items-center">
								<Skeleton className="h-4 w-20 bg-[#E1CEB2]/30" />
								<Skeleton className="h-8 w-8 rounded-xl bg-[#E1CEB2]/20" />
							</div>
							<Skeleton className="h-8 w-32 bg-[#E1CEB2]/40" />
							<Skeleton className="h-3 w-24 bg-[#E1CEB2]/10" />
						</div>
					</Card>
				))}
			</div>

			{/* 2. Charts & Top Products Skeleton */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
				{/* Sales Chart Mockup */}
				<Card className="p-6 border-[#E1CEB2]/40 bg-white/50 h-[380px] flex flex-col">
					<Skeleton className="h-6 w-48 mb-6 bg-[#E1CEB2]/30" />
					<div className="flex-1 flex items-end gap-2 px-2">
						{[...Array(12)].map((_, i) => (
							<Skeleton key={i} className="w-full bg-[#F2EDE3]" style={{ height: heights[i] }} />
						))}
					</div>
				</Card>
				{/* Top Products Mockup */}
				<Card className="p-6 border-[#E1CEB2]/40 bg-white/50 h-[380px]">
					<Skeleton className="h-6 w-40 mb-6 bg-[#E1CEB2]/30" />
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((i) => (
							<div key={i} className="flex items-center gap-4">
								<Skeleton className="h-12 w-12 rounded-xl bg-[#F2EDE3]" />
								<div className="space-y-2 flex-1">
									<Skeleton className="h-4 w-3/4 bg-[#E1CEB2]/20" />
									<Skeleton className="h-3 w-1/4 bg-[#E1CEB2]/10" />
								</div>
								<Skeleton className="h-4 w-12 bg-[#E1CEB2]/30" />
							</div>
						))}
					</div>
				</Card>
			</div>

			{/* 3. Category Analysis & Customizations Skeleton */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
				<Card className="lg:col-span-2 p-6 border-[#E1CEB2]/40 bg-white/50 h-[300px]">
					<Skeleton className="h-6 w-40 mb-6 bg-[#E1CEB2]/30" />
					<div className="flex gap-6 h-full items-center justify-around">
						<Skeleton className="h-40 w-40 rounded-full bg-[#F2EDE3]" />
						<div className="space-y-3 flex-1">
							{[1, 2, 3].map((i) => (
								<Skeleton key={i} className="h-4 w-full bg-[#E1CEB2]/20" />
							))}
						</div>
					</div>
				</Card>
				<Card className="p-6 border-[#E1CEB2]/40 bg-white/50 h-[300px]">
					<Skeleton className="h-6 w-48 mb-6 bg-[#E1CEB2]/30" />
					<div className="space-y-4">
						{[1, 2, 3, 4].map((i) => (
							<div key={i} className="space-y-2">
								<div className="flex justify-between">
									<Skeleton className="h-3 w-20 bg-[#E1CEB2]/20" />
									<Skeleton className="h-3 w-10 bg-[#E1CEB2]/30" />
								</div>
								<Skeleton className="h-2 w-full bg-[#F2EDE3]" />
							</div>
						))}
					</div>
				</Card>
			</div>
		</div>
	);
};
