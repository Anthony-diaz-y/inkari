import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock } from 'lucide-react';

interface FiltersProps {
	filters: { period: 'weekly' | 'monthly' | 'yearly' | 'general'; year: number; month: number };
	setFilters: (filters: any) => void;
}

export const DashboardFilters = ({ filters, setFilters }: FiltersProps) => {
	const now = new Date();
	const currentYear = now.getFullYear();
	const currentMonth = now.getMonth() + 1; // getMonth() es 0-11

	const years = Array.from({ length: 3 }, (_, i) => currentYear - i);

	const allMonths = [
		{ v: 1, n: 'Enero' },
		{ v: 2, n: 'Febrero' },
		{ v: 3, n: 'Marzo' },
		{ v: 4, n: 'Abril' },
		{ v: 5, n: 'Mayo' },
		{ v: 6, n: 'Junio' },
		{ v: 7, n: 'Julio' },
		{ v: 8, n: 'Agosto' },
		{ v: 9, n: 'Septiembre' },
		{ v: 10, n: 'Octubre' },
		{ v: 11, n: 'Noviembre' },
		{ v: 12, n: 'Diciembre' },
	];

	// Filtramos los meses: Si el año seleccionado es el actual solo mostramos hasta el mes actual.
	const availableMonths = filters.year === currentYear ? allMonths.filter((m) => m.v <= currentMonth) : allMonths;

	// Lógica de seguridad: Si al cambiar de año el mes seleccionado queda fuera de rango reseteamos al mes actual.
	const handleYearChange = (yearStr: string) => {
		const newYear = parseInt(yearStr);
		let newMonth = filters.month;

		if (newYear === currentYear && filters.month > currentMonth) {
			newMonth = currentMonth;
		}

		setFilters({ ...filters, year: newYear, month: newMonth });
	};

	return (
		<div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-2xl border border-[#E1CEB2] shadow-sm mb-8">
			{/* Selector de Periodo */}
			<div className="flex items-center gap-2 px-3 border-r border-[#F2EDE3]">
				<Clock size={16} className="text-[#B76B39]" />
				<Select value={filters.period} onValueChange={(v: any) => setFilters({ ...filters, period: v })}>
					<SelectTrigger className="w-[130px] border-none font-bold text-[#5B3C29] focus:ring-0">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="general">General</SelectItem>
						<SelectItem value="weekly">Semanal</SelectItem>
						<SelectItem value="monthly">Mensual</SelectItem>
						<SelectItem value="yearly">Anual</SelectItem>
					</SelectContent>
				</Select>
			</div>

			{/* Selectores Dinámicos */}
			<div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2">
				{filters.period !== 'weekly' && filters.period !== 'general' && (
					<>
						<Calendar size={16} className="text-[#B76B39] ml-2" />
						<Select value={filters.year.toString()} onValueChange={handleYearChange}>
							<SelectTrigger className="w-[100px] border-none font-bold text-[#5B3C29] focus:ring-0">
								<SelectValue placeholder="Año" />
							</SelectTrigger>
							<SelectContent>
								{years.map((y) => (
									<SelectItem key={y} value={y.toString()}>
										{y}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</>
				)}

				{filters.period === 'monthly' && (
					<Select value={filters.month.toString()} onValueChange={(v) => setFilters({ ...filters, month: parseInt(v) })}>
						<SelectTrigger className="w-[130px] border-none font-bold text-[#5B3C29] focus:ring-0">
							<SelectValue placeholder="Mes" />
						</SelectTrigger>
						<SelectContent>
							{availableMonths.map((m) => (
								<SelectItem key={m.v} value={m.v.toString()}>
									{m.n}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				)}
			</div>

			<div className="ml-auto pr-4 italic text-[10px] text-[#8B6C5B] font-medium hidden md:block">
				Excluyendo meses futuros para {currentYear}
			</div>
		</div>
	);
};
