import { Op } from 'sequelize';
import { Product } from '../models';

export const slugify = (text: string) =>
	text
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '') // quita tildes
		.replace(/[^\w\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.trim();

// Si dos productos tienen el mismo nombre: "Americano" → "americano-2"
export const generateUniqueSlug = async (name: string, excludeId?: number) => {
	const base = slugify(name);
	let slug = base;
	let count = 1;

	while (true) {
		const existing = await Product.findOne({
			where: {
				slug,
				...(excludeId && { id: { [Op.ne]: excludeId } }),
			},
		});
		if (!existing) return slug;
		slug = `${base}-${++count}`;
	}
};
