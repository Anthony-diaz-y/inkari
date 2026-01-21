import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Props {
	mounted?: boolean;
	hideHeader?: boolean;
}

export const CuponesSkeleton = ({ mounted = false, hideHeader = false }: Props) => {
	return (
		<div className="animate-pulse">
			{/* 1. Título y Subtítulo */}
			{!hideHeader && (
				<div className="mb-6">
					{mounted ? (
						<h2 className="text-3xl font-bold text-foreground">Cupones</h2>
					) : (
						<Skeleton className="h-9 w-40 bg-foreground/10" />
					)}
					{mounted ? (
						<p className="text-sm text-muted-foreground mt-1">Gestiona los descuentos exclusivos de Inkari</p>
					) : (
						<Skeleton className="h-4 w-72 mt-2 bg-muted-foreground/10" />
					)}
				</div>
			)}

			{/* 2. Card de Filtros y Stats */}
			<Card className="p-6 mb-6 border-[#e1ceb2]">
				{!hideHeader && (
					<div className="flex flex-col md:flex-row gap-4 mb-6">
						<Skeleton className="flex-1 h-10 rounded-md bg-[#FBF9F4]" />
						<Skeleton className="w-full md:w-[200px] h-10 rounded-md bg-[#FBF9F4]" />
						<Skeleton className="w-full md:w-[150px] h-10 rounded-md bg-[#5B3C29]/20" />
					</div>
				)}

				{/* Cards de Estadísticas */}
				<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
					{[1, 2, 3].map((i) => (
						<div key={i} className="text-center p-3 bg-[#F2EDE3]/40 rounded-lg border border-[#e1ceb2]/30">
							<Skeleton className="h-7 w-12 mx-auto mb-2 bg-[#342419]/10" />
							<Skeleton className="h-3 w-24 mx-auto bg-[#857162]/20" />
						</div>
					))}
				</div>
			</Card>

			{/* 3. Tabla de Cupones */}
			<Card className="overflow-hidden border-[#e1ceb2]">
				<Table>
					<TableHeader className="bg-[#F2EDE3]">
						<TableRow>
							<TableHead className="w-[200px]">Código</TableHead>
							<TableHead>Descuento</TableHead>
							<TableHead>Uso</TableHead>
							<TableHead>Vence el</TableHead>
							<TableHead>Estado</TableHead>
							<TableHead className="text-right">Acciones</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{[1, 2, 3, 4, 5].map((i) => (
							<TableRow key={i}>
								<TableCell>
									<div className="flex items-center gap-3">
										<Skeleton className="h-8 w-8 rounded-lg bg-[#F2EDE3]" />
										<Skeleton className="h-4 w-24 bg-foreground/10" />
									</div>
								</TableCell>
								<TableCell>
									<Skeleton className="h-6 w-16 rounded-md bg-[#e1ceb2]/40" />
								</TableCell>
								<TableCell>
									<div className="flex items-center gap-1">
										<Skeleton className="h-4 w-4 bg-foreground/10" />
										<Skeleton className="h-3 w-8 bg-muted-foreground/10" />
									</div>
								</TableCell>
								<TableCell>
									<div className="flex items-center gap-2">
										<Skeleton className="h-3.5 w-3.5 rounded-full bg-[#b76b39]/20" />
										<Skeleton className="h-3.5 w-24 bg-foreground/10" />
									</div>
								</TableCell>
								<TableCell>
									<Skeleton className="h-6 w-20 rounded-full bg-muted/40" />
								</TableCell>
								<TableCell>
									<div className="flex gap-2 justify-end">
										<Skeleton className="h-9 w-9 rounded-md bg-[#F2EDE3]" />
										<Skeleton className="h-9 w-9 rounded-md bg-[#F2EDE3]" />
									</div>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</Card>
		</div>
	);
};
