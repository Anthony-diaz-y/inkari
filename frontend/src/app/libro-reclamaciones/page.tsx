import LibroReclamacionesContainer from '@/modules/legal/container/LibroReclamacionesContainer';

export const metadata = {
	title: 'Libro de Reclamaciones',
	description: 'Formulario para presentar reclamaciones, quejas o sugerencias sobre los productos o servicios de Inkari.',
};

export default function LibroReclamacionesPage() {
	return <LibroReclamacionesContainer />;
}
