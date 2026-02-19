// scripts/migrate-slugs.ts
// Corre UNA SOLA VEZ para generar slugs en productos existentes
// npx ts-node scripts/migrate-slugs.ts

import { Op } from 'sequelize';
import sequelize from '../config/db';
import { Product } from '../models';
import { slugify } from '../utils/slugify';

const generateUniqueSlug = async (name: string, excludeId: number): Promise<string> => {
	const base = slugify(name);
	let slug = base;
	let count = 1;

	while (true) {
		const existing = await Product.findOne({
			where: { slug, id: { [Op.ne]: excludeId } },
		});
		if (!existing) return slug;
		slug = `${base}-${++count}`;
	}
};

const run = async () => {
	await sequelize.authenticate();
	console.log('DB conectada ✓');

	const products = await Product.findAll({ order: [['id', 'ASC']] });
	console.log(`Generando slugs para ${products.length} productos...`);

	for (const product of products) {
		if (product.slug) {
			console.log(`  ⏭  Omitido (ya tiene slug): ${product.name} → ${product.slug}`);
			continue;
		}

		const slug = await generateUniqueSlug(product.name, product.id);
		await product.update({ slug });
		console.log(`  ✓  ${product.name} → ${slug}`);
	}

	console.log('\n✅ Migración completada.');
	process.exit(0);
};

run().catch((err) => {
	console.error('❌ Error en migración:', err);
	process.exit(1);
});
