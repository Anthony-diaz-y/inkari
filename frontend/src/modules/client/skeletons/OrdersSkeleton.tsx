'use client';

import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export function OrdersSkeleton() {
	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="max-w-4xl mx-auto px-4 py-8 space-y-8"
		>
			{/* Header Skeleton */}
			<header className="space-y-3">
				<Skeleton className="h-9 w-48 bg-[#e1ceb2]/30 rounded-lg" />
				<Skeleton className="h-4 w-64 bg-[#e1ceb2]/20 rounded-lg" />
			</header>

			{/* List of Card Skeletons */}
			<div className="space-y-4">
				{[1, 2, 3].map((i) => (
					<Card key={i} className="p-5 border-[#e1ceb2]/50 shadow-none">
						<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
							{/* Info Principal Skeleton */}
							<div className="flex gap-4">
								<Skeleton className="h-16 w-16 rounded-xl bg-[#F2EDE3]/50 shrink-0" />

								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Skeleton className="h-5 w-24 bg-[#e1ceb2]/30 rounded-md" />
										<Skeleton className="h-5 w-20 bg-[#e1ceb2]/20 rounded-full" />
									</div>
									<Skeleton className="h-3 w-32 bg-[#e1ceb2]/20 rounded-full" />
									<Skeleton className="h-3 w-48 bg-[#e1ceb2]/10 rounded-full" />
								</div>
							</div>

							{/* Pago Skeleton */}
							<div className="flex items-center justify-between md:flex-col md:items-end md:justify-center gap-2">
								<div className="space-y-1 md:text-right">
									<Skeleton className="h-2 w-12 bg-[#e1ceb2]/20 rounded-full ml-auto" />
									<Skeleton className="h-7 w-24 bg-[#e1ceb2]/30 rounded-md" />
								</div>
								<Skeleton className="h-4 w-20 bg-[#e1ceb2]/20 rounded-full" />
							</div>
						</div>

						{/* Items Footer Skeleton */}
						<div className="mt-4 pt-4 border-t border-[#f2ede3] flex items-center gap-2">
							<Skeleton className="h-3 w-12 bg-[#e1ceb2]/20 rounded-full" />
							<Skeleton className="h-6 w-28 bg-[#FBF9F4] rounded-md border border-[#e1ceb2]/30" />
							<Skeleton className="h-6 w-28 bg-[#FBF9F4] rounded-md border border-[#e1ceb2]/30" />
						</div>
					</Card>
				))}
			</div>
		</motion.div>
	);
}
