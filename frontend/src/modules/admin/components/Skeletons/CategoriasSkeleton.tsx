import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Props {
	mounted?: boolean;
	hideHeader?: boolean;
}

export const CategoriasSkeleton = ({ mounted = false, hideHeader = false }: Props) => {
	return (
		<div className="animate-pulse">
			{/* 1. Título y Subtítulo (Condicional) */}
			{!hideHeader && (
				<div className="mb-6">
					{mounted ? (
						<h2 className="text-3xl font-bold text-foreground">Categorías</h2>
					) : (
						<Skeleton className="h-9 w-48 bg-foreground/10" />
					)}
					{mounted ? (
						<p className="text-sm text-muted-foreground mt-1">Gestiona las categorías de productos</p>
					) : (
						<Skeleton className="h-4 w-60 mt-2 bg-muted-foreground/10" />
					)}
				</div>
			)}

			{/* 2. Card de Herramientas y Stats */}
			<Card className="p-6 mb-6 border-[#E1CEB2]/40">
				{!hideHeader && (
					<div className="flex flex-col md:flex-row gap-4 mb-6">
						<Skeleton className="flex-1 h-10 rounded-md bg-[#F2EDE3]" />
						<Skeleton className="w-full md:w-[200px] h-10 rounded-md bg-[#F2EDE3]" />
						<Skeleton className="w-full md:w-[160px] h-10 rounded-md bg-[#5B3C29]/20" />
					</div>
				)}

				{/* Tarjetas de Stats (4 columnas en categorías) */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
					{[1, 2, 3, 4].map((i) => (
						<div key={i} className="text-center p-3 bg-[#F2EDE3]/50 rounded-lg border border-[#E1CEB2]/20">
							<Skeleton className="h-7 w-10 mx-auto mb-2 bg-[#342419]/10" />
							<Skeleton className="h-3 w-16 mx-auto bg-[#857162]/20" />
						</div>
					))}
				</div>
			</Card>

			{/* 3. Tabla de Categorías Skeleton */}
			<Card className="border-[#E1CEB2]/40">
				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className="w-[80px]">Imagen</TableHead>
								<TableHead>Nombre</TableHead>
								<TableHead>Descripción</TableHead>
								<TableHead>Productos</TableHead>
								<TableHead>Estado</TableHead>
								<TableHead className="text-right">Acciones</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{[1, 2, 3, 4, 5].map((i) => (
								<TableRow key={i}>
									<TableCell>
										<Skeleton className="w-12 h-12 rounded-md bg-[#F2EDE3]" />
									</TableCell>
									<TableCell>
										<Skeleton className="h-4 w-32 bg-foreground/10" />
									</TableCell>
									<TableCell>
										<Skeleton className="h-4 w-48 bg-muted-foreground/10" />
									</TableCell>
									<TableCell>
										<Skeleton className="h-6 w-12 rounded-md bg-secondary/30" />
									</TableCell>
									<TableCell>
										<Skeleton className="h-6 w-20 rounded-full bg-muted/40" />
									</TableCell>
									<TableCell>
										<div className="flex gap-2 justify-end">
											<Skeleton className="h-8 w-8 rounded-md bg-[#F2EDE3]" />
											<Skeleton className="h-8 w-8 rounded-md bg-[#F2EDE3]" />
											<Skeleton className="h-8 w-8 rounded-md bg-[#F2EDE3]" />
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</Card>
		</div>
	);
};
