export default function JsonLd() {
	const schema = {
		'@context': 'https://schema.org',
		'@type': 'CafeOrCoffeeShop',
		name: 'Inkari',
		url: 'https://inkari.shop',
		logo: 'https://inkari.shop/inkari-logo.png', // Asegúrate de que esta ruta exista
		image: 'https://inkari.shop/banner-auth.jpeg',
		description: 'Descubre Inkari, la mejor experiencia en café peruano de especialidad en Lima.',
		address: {
			'@type': 'PostalAddress',
			streetAddress: 'C. Las Orquídeas 535',
			addressLocality: 'San Isidro',
			addressRegion: 'Lima',
			addressCountry: 'PE',
		},
		priceRange: '$$',
		openingHoursSpecification: [
			{
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
				opens: '08:00',
				closes: '22:00',
			},
		],
		sameAs: ['https://www.instagram.com/inkari.cafe', 'https://www.facebook.com/inkari.cafe'],
	};

	return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
