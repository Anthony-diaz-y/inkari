import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const ProductSizesSkeleton = () => {
	return (
		<div className="space-y-6 animate-pulse">
			{/* 1. Header Stats */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				{[1, 2, 3].map((i) => (
					<Card key={i} className="p-4 flex items-center justify-between bg-white border-[#E1CEB2]/30">
						<div className="space-y-2">
							<Skeleton className="h-3 w-24 bg-muted-foreground/10" />
							<Skeleton className="h-8 w-12 bg-foreground/10" />
						</div>
						<Skeleton className="h-8 w-8 rounded-full bg-primary/10" />
					</Card>
				))}
			</div>

			{/* 2. Toolbar */}
			<div className="flex flex-col md:flex-row gap-4 items-center justify-between">
				<div className="flex-1 flex gap-4 w-full md:w-auto">
					{/* Buscador */}
					<Skeleton className="h-10 w-full md:w-80 rounded-md bg-[#F2EDE3]" />
					{/* Filtro */}
					<Skeleton className="h-10 w-full md:w-48 rounded-md bg-[#F2EDE3]" />
				</div>
				{/* Botón Agregar */}
				<Skeleton className="h-10 w-full md:w-40 rounded-md bg-[#5D4032]/20" />
			</div>

			{/* 3. Grid de Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				{[1, 2, 3, 4].map((i) => (
					<Card key={i} className="p-5 flex flex-col justify-between h-[140px] border-[#E1CEB2]/30">
						<div className="flex justify-between items-start mb-4">
							<div className="flex items-center gap-3">
								<Skeleton className="h-10 w-10 rounded-full bg-orange-100" />
								<div className="space-y-2">
									<Skeleton className="h-5 w-24 bg-foreground/10" />
									<Skeleton className="h-3 w-32 bg-muted-foreground/10" />
								</div>
							</div>
							{/* Badge de Estado */}
							<Skeleton className="h-6 w-16 rounded-full bg-muted/30" />
						</div>

						{/* Acciones Inferiores */}
						<div className="flex justify-end gap-2 border-t pt-3 mt-auto">
							<Skeleton className="h-8 w-8 rounded-md bg-[#F2EDE3]" />
							<Skeleton className="h-8 w-8 rounded-md bg-[#F2EDE3]" />
							<Skeleton className="h-8 w-8 rounded-md bg-[#F2EDE3]" />
						</div>
					</Card>
				))}
			</div>
		</div>
	);
};
