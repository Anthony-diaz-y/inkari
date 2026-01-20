import { useState } from 'react';
import api from '@/shared/api/api';
import { toast } from 'sonner';

export const useReportDownload = () => {
	const [isDownloading, setIsDownloading] = useState(false);

	const downloadReport = async (filters: { period: string; year?: number; month?: number }) => {
		setIsDownloading(true);
		try {
			// Limpiamos parámetros según el periodo
			const cleanParams: any = { period: filters.period };
			if (filters.period === 'monthly') {
				cleanParams.year = filters.year;
				cleanParams.month = filters.month;
			} else if (filters.period === 'yearly') {
				cleanParams.year = filters.year;
			}

			const response = await api.get(`/admin/dashboard/reports/sales-pdf`, {
				params: cleanParams, // Axios construye la URL limpia automáticamente
				responseType: 'blob',
			});

			const contentDisposition = response.headers['content-disposition'];
			let fileName = `Reporte_Inkari_${filters.period}.pdf`;

			if (contentDisposition) {
				const fileNameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
				if (fileNameMatch && fileNameMatch[1]) {
					fileName = fileNameMatch[1];
				}
			}

			const url = window.URL.createObjectURL(new Blob([response.data]));
			const link = document.createElement('a');
			link.href = url;
			link.setAttribute('download', fileName);
			document.body.appendChild(link);
			link.click();
			link.remove();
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
