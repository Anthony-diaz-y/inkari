'use client';

import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

export function ProfileSkeleton() {
	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="max-w-4xl mx-auto p-6 space-y-6"
		>
			{/* Skeleton del Header de Bienvenida */}
			<div className="bg-irish/10 h-40 w-full rounded-[2.5rem] border-b-8 border-spanish/20 flex justify-between items-center p-8 relative overflow-hidden">
				<div className="space-y-3 z-10">
					<Skeleton className="h-10 w-48 bg-spanish/20 rounded-xl" />
					<Skeleton className="h-3 w-32 bg-spanish/20 rounded-full" />
				</div>
				<Skeleton className="bg-white/5 h-20 w-32 rounded-3xl z-10" />
				{/* Decoración de la estrella en el skeleton */}
				<div className="absolute -bottom-6 -left-6 w-40 h-40 bg-white/5 rounded-full rotate-12" />
			</div>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
				<div className="md:col-span-2 space-y-6">
					{/* Skeleton Información de la Cuenta */}
					<section className="bg-white p-8 rounded-[2rem] border border-spanish shadow-sm space-y-8">
						<div className="flex justify-between items-center">
							<Skeleton className="h-4 w-40 bg-spanish/20 rounded-full" />
							<Skeleton className="h-8 w-28 bg-spanish/20 rounded-xl" />
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
							{[1, 2, 3, 4].map((i) => (
								<div key={i} className="space-y-2">
									<Skeleton className="h-2 w-20 bg-spanish/10 rounded-full" />
									<Skeleton className="h-4 w-32 bg-spanish/20 rounded-full" />
								</div>
							))}
						</div>
					</section>

					{/* Skeleton Dirección */}
					<section className="bg-white p-8 rounded-[2rem] border border-spanish shadow-sm space-y-4">
						<Skeleton className="h-4 w-36 bg-spanish/20 rounded-full" />
						<Skeleton className="h-4 w-full bg-spanish/10 rounded-full" />
					</section>
				</div>

				{/* Skeleton Card Prime */}
				<div className="md:col-span-1">
					<div className="h-full bg-muted/10 p-8 rounded-[2.5rem] border-2 border-spanish/30 flex flex-col justify-between space-y-6">
						<div className="space-y-6">
							<Skeleton className="h-16 w-16 bg-spanish/20 rounded-2xl" />
							<Skeleton className="h-6 w-32 bg-spanish/20 rounded-full" />
							<div className="space-y-2">
								<Skeleton className="h-3 w-full bg-spanish/10 rounded-full" />
								<Skeleton className="h-3 w-full bg-spanish/10 rounded-full" />
								<Skeleton className="h-3 w-2/3 bg-spanish/10 rounded-full" />
							</div>
						</div>
						<Skeleton className="h-12 w-full bg-spanish/20 rounded-2xl" />
					</div>
				</div>
			</div>
		</motion.div>
	);
}
