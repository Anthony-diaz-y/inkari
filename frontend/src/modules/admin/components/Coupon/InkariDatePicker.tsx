'use client';

import { addHours, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/shared/lib/utils';

interface InkariDatePickerProps {
	value: string;
	onChange: (date: string) => void;
	error?: string;
	label?: string;
}

export const InkariDatePicker = ({ value, onChange, error, label }: InkariDatePickerProps) => {
	const dateValue = value ? addHours(parseISO(value), 5) : undefined;

	const formatDisplayDate = (date: Date) => {
		const formatted = format(date, 'PPP', { locale: es });
		return formatted.charAt(0).toUpperCase() + formatted.slice(1);
	};

	return (
		<div className="flex flex-col gap-2">
			{label && <label className="text-sm font-semibold text-primary/80">{label}</label>}
			<Popover>
				<PopoverTrigger asChild>
					<Button
						variant="outline"
						className={cn(
							'w-full justify-start text-left font-normal  border-[#e1ceb2] bg-[#FBF9F4] transition-all hover:border-[#b76b39]',
							!value && 'text-muted-foreground',
						)}
					>
						<CalendarIcon className="mr-2 h-4 w-4 text-[#b76b39] hover:text-[#FBF9F4]" />
						{value && dateValue ? formatDisplayDate(dateValue) : <span>Selecciona una fecha</span>}
					</Button>
				</PopoverTrigger>
				<PopoverContent className="w-auto p-0 border-[#e1ceb2]" align="start">
					<Calendar
						mode="single"
						selected={dateValue}
						locale={es}
						onSelect={(date) => {
							if (date) {
								onChange(format(date, 'yyyy-MM-dd'));
							}
						}}
						disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
						initialFocus
						classNames={{
							day_selected: 'bg-[#5E3E2B] text-white hover:bg-[#5E3E2B] focus:bg-[#5E3E2B] rounded-md',
							day_today: 'bg-[#e1ceb2] text-[#5E3E2B] font-bold rounded-md',
							caption_label: 'capitalize font-bold text-[#5E3E2B]',
						}}
					/>
				</PopoverContent>
			</Popover>
			{error && <span className="text-xs text-red-500 font-medium">{error}</span>}
		</div>
	);
};
