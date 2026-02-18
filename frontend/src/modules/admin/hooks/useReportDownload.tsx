import { useState } from 'react';
import api from '@/shared/api/api';
import { sileo } from 'sileo';
import { CloudAlert, Rocket } from 'lucide-react';

export const useReportDownload = () => {
	const [isDownloading, setIsDownloading] = useState(false);

	// Función genérica para descargar archivos PDF
	const downloadFile = async (endpoint: string, defaultName: string) => {
		setIsDownloading(true);

		// 💡 Definimos la lógica de descarga como una función interna o promesa
		const fetchAndDownload = async () => {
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

			return response; // Importante para el éxito de la promesa
		};

		// 💡 Usamos sileo.promise para envolver la ejecución
		sileo.promise(fetchAndDownload(), {
			loading: { title: 'Generando reporte estratégico...', icon: <Rocket /> },
			success: { title: 'Reporte generado', description: 'Tu reporte se ha descargado correctamente.', icon: <Rocket /> },
			error: {
				title: 'Error al generar el reporte',
				description: 'Hubo un problema al descargar el reporte. Intenta nuevamente.',
				icon: <CloudAlert />,
			},
		});

		// Mantenemos el finally para el estado del botón local si es necesario
		setIsDownloading(false);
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
