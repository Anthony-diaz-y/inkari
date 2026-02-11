import { useState } from 'react';
import api from '@/shared/api/api';
import { toast } from 'sonner';

export const useReportDownload = () => {
	const [isDownloading, setIsDownloading] = useState(false);

	// Función genérica para descargar archivos PDF
	const downloadFile = async (endpoint: string, defaultName: string) => {
		setIsDownloading(true);
		try {
			const response = await api.get(endpoint, {
				responseType: 'blob',
			});

			// Extraer nombre del archivo del header
			const contentDisposition = response.headers['content-disposition'];
			let fileName = defaultName;

			if (contentDisposition) {
				const fileNameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
				if (fileNameMatch && fileNameMatch[1]) {
					fileName = fileNameMatch[1].replace(/['"]/g, '');
				}
			}

			// Crear el link de descarga
			const url = window.URL.createObjectURL(new Blob([response.data]));
			const link = document.createElement('a');
			link.href = url;
			link.setAttribute('download', fileName);
			document.body.appendChild(link);
			link.click();

			// Limpieza
			link.remove();
			window.URL.revokeObjectURL(url);

			toast.success(`Reporte generado con éxito`);
		} catch (error) {
			console.error('Error descargando el PDF:', error);
			toast.error('No se pudo generar el reporte');
		} finally {
			setIsDownloading(false);
		}
	};

	// Reporte de Ventas (Dashboard)
	const downloadReport = async (filters: { period: string; year?: number; month?: number }) => {
		const params = new URLSearchParams({
			period: filters.period,
			...(filters.year && { year: filters.year.toString() }),
			...(filters.month && { month: filters.month.toString() }),
		});

		await downloadFile(`/admin/dashboard/reports/sales-pdf?${params}`, `Reporte_Inkari_${filters.period}.pdf`);
	};

	// Reporte de Inventario (Productos)
	const downloadProductsReport = async () => {
		await downloadFile(`/admin/dashboard/reports/products-pdf`, 'Reporte_Inventario_Inkari.pdf');
	};

	return { downloadReport, downloadProductsReport, isDownloading };
};
