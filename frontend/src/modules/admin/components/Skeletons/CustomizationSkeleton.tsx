import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
	mounted?: boolean;
	hideHeader?: boolean;
}

export const CustomizationSkeleton = ({ mounted = false, hideHeader = false }: Props) => {
	return (
		<div className="animate-pulse space-y-6">
			{/* Encabezado */}
			{!hideHeader && (
				<div>
					{mounted ? (
						<h1 className="text-3xl font-bold text-foreground">Opciones de Personalización</h1>
					) : (
						<Skeleton className="h-9 w-80 bg-foreground/10" />
					)}
					{mounted ? (
						<p className="text-muted-foreground mt-1">Gestiona las categorías de opciones y sus variantes para personalizar productos</p>
					) : (
						<Skeleton className="h-4 w-full max-w-2xl mt-2 bg-muted-foreground/10" />
					)}
				</div>
			)}

			{/* Tarjetas de Estadísticas */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				{[1, 2, 3, 4].map((i) => (
					<div key={i} className="bg-white border border-gray-200 rounded-lg p-4">
						<Skeleton className="h-4 w-24 bg-muted-foreground/10 mb-2" />
						<Skeleton className="h-8 w-12 bg-foreground/10" />
					</div>
				))}
			</div>

			{/* Categorías Skeleton */}
			<div className="space-y-4">
				{[1, 2, 3].map((categoryIdx) => (
					<Card key={categoryIdx} className="bg-white border border-gray-200 overflow-hidden">
						{/* Header de Categoría */}
						<div className="bg-linear-to-r from-amber-50 to-orange-50 p-4 border-b border-gray-200">
							<div className="flex justify-between items-start">
								<div className="flex items-start gap-3 flex-1">
									<Skeleton className="w-5 h-5 rounded" />
									<div className="flex-1 space-y-2">
										<Skeleton className="h-5 w-40 bg-foreground/10" />
										<Skeleton className="h-4 w-full max-w-md bg-muted-foreground/10" />
										<div className="flex gap-2 mt-3">
											<Skeleton className="h-6 w-24 rounded-full bg-secondary/30" />
											<Skeleton className="h-6 w-20 rounded-full bg-secondary/30" />
											<Skeleton className="h-6 w-16 rounded-full bg-secondary/30" />
										</div>
									</div>
								</div>
								<div className="flex gap-2">
									<Skeleton className="w-9 h-9 rounded" />
									<Skeleton className="w-9 h-9 rounded" />
								</div>
							</div>
						</div>

						{/* Opciones */}
						<div className="p-4 space-y-4">
							<div className="flex justify-between items-center">
								<Skeleton className="h-4 w-32 bg-muted-foreground/10" />
								<Skeleton className="h-9 w-32 rounded bg-[#5B3C29]/10" />
							</div>

							{/* Grid de opciones */}
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
								{[1, 2, 3].map((optIdx) => (
									<div 
										key={optIdx}
										className="border border-gray-200 rounded p-3"
									>
										<div className="flex justify-between items-start gap-2">
											<div className="flex-1 space-y-2">
												<Skeleton className="h-4 w-32 bg-foreground/10" />
												<Skeleton className="h-3 w-24 bg-muted-foreground/10" />
												<Skeleton className="h-4 w-16 bg-amber-100/50 mt-2" />
												<Skeleton className="h-5 w-12 rounded text-xs bg-secondary/30 mt-2" />
											</div>
											<div className="flex gap-1">
												<Skeleton className="w-8 h-8 rounded" />
												<Skeleton className="w-8 h-8 rounded" />
											</div>
										</div>
									</div>
								))}
							</div>
						</div>
					</Card>
				))}
			</div>
		</div>
	);
};
