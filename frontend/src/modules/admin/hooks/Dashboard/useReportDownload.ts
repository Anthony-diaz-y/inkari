import { useState } from 'react';
import api from '@/shared/api/api';
import { toast } from 'sonner';

export const useReportDownload = () => {
	const [isDownloading, setIsDownloading] = useState(false);

	const downloadReport = async (filters: { period: string; year?: number; month?: number }) => {
		setIsDownloading(true);
		try {
			const params = new URLSearchParams();
			params.append('period', filters.period);
			if (filters.year) params.append('year', filters.year.toString());
			if (filters.month) params.append('month', filters.month.toString());

			const response = await api.get(`/admin/dashboard/reports/sales-pdf?${params.toString()}`, {
				responseType: 'blob',
			});

			// --- LOGICA DE EXTRACCIÓN DE NOMBRE DE ARCHIVO DEL BACK ---
			const contentDisposition = response.headers['content-disposition'];
			let fileName = `Reporte_Inkari_${filters.period}.pdf`; // Fallback

			if (contentDisposition) {
				// Buscamos filename=nombre_archivo.pdf en el string del header
				const fileNameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
				if (fileNameMatch && fileNameMatch[1]) {
					fileName = fileNameMatch[1];
				}
			}

			// Crear un link temporal para la descarga
			const url = window.URL.createObjectURL(new Blob([response.data]));
			const link = document.createElement('a');
			link.href = url;

			// Usamos el nombre que extrajimos
			link.setAttribute('download', fileName);

			document.body.appendChild(link);
			link.click();

			// Limpieza
			link.parentNode?.removeChild(link);
			window.URL.revokeObjectURL(url);

			toast.success(`Reporte ${fileName.split('.')[0]} generado con éxito`);
		} catch (error) {
			console.error('Error descargando el PDF:', error);
			toast.error('No se pudo generar el reporte');
		} finally {
			setIsDownloading(false);
		}
	};

	return { downloadReport, isDownloading };
};
