import { Request, Response } from 'express';
import { Sequelize } from 'sequelize-typescript';
import {
	Category,
	CustomizationCategory,
	CustomizationOption,
	Order,
	OrderItem,
	Product,
	ProductCustomization,
	ProductSize,
	Size,
} from '../models';
import { logActivity } from '../utils/logger';
import { deleteImage, extractPublicId, uploadImage } from '../utils/upload';
import { clearProductCache, reportCache } from '../utils/cache';
import { slugify } from '../utils/slugify';
import { Op } from 'sequelize';

const generateUniqueSlug = async (name: string, excludeId?: number): Promise<string> => {
	const base = slugify(name);
	let slug = base;
	let count = 1;

	while (true) {
		const existing = await Product.findOne({
			where: {
				slug,
				...(excludeId ? { id: { [Op.ne]: excludeId } } : {}),
			},
		});
		if (!existing) return slug;
		slug = `${base}-${++count}`;
	}
};

export class ProductController {
	// ==========================================
	// PÚBLICO: Obtiene solo productos ACTIVOS
	// ==========================================
	static getAllProducts = async (req: Request, res: Response) => {
		const { categoryId } = req.query;
		const cacheKey = categoryId ? `products_cat_${categoryId}` : `products_all`;
		const cachedProducts = reportCache.get(cacheKey);

		try {
			if (cachedProducts) return res.json(cachedProducts);

			const where: any = { isActive: true };
			if (categoryId) where.categoryId = categoryId;

			const productsResult = await Product.findAll({
				where,
				include: [
					{
						model: Category,
						as: 'category',
						where: { isActive: true },
						attributes: ['id', 'name'],
					},
					{
						model: ProductSize,
						as: 'sizes',
						where: { isActive: true },
						required: false,
						attributes: ['id', 'sizeId', 'priceModifier'],
						include: [{ model: Size, as: 'size', attributes: ['id', 'name', 'volume'] }],
					},
				],
				order: [
					['name', 'ASC'],
					[{ model: ProductSize, as: 'sizes' }, 'priceModifier', 'ASC'],
				],
			});

			const products = productsResult.map((p) => p.get({ plain: true }));
			reportCache.set(cacheKey, products);
			res.json(products);
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Error al obtener productos' });
		}
	};

	// ==========================================
	// PÚBLICO: Detalle por SLUG (para la tienda)
	// ==========================================
	static getProductBySlug = async (req: Request, res: Response) => {
		const { slug } = req.params;
		const cacheKey = `product_slug_${slug}`;
		const cached = reportCache.get(cacheKey);

		try {
			if (cached) return res.json(cached);

			const productResult = await Product.findOne({
				where: { slug, isActive: true },
				include: [
					{
						model: Category,
						as: 'category',
						attributes: ['id', 'name', 'description'],
					},
					{
						model: ProductSize,
						as: 'sizes',
						where: { isActive: true },
						required: false,
						attributes: ['id', 'sizeId', 'priceModifier', 'isActive'],
						include: [{ model: Size, as: 'size', attributes: ['id', 'name', 'description', 'volume'] }],
					},
					{
						model: ProductCustomization,
						as: 'customizations',
						required: false,
						attributes: ['id', 'customizationCategoryId', 'isRequired', 'sortOrder'],
						include: [
							{
								model: CustomizationCategory,
								as: 'customizationCategory',
								attributes: ['id', 'name', 'description', 'selectionType', 'maxSelections', 'minSelections', 'isRequired'],
								include: [
									{
										model: CustomizationOption,
										as: 'options',
										where: { isActive: true },
										required: false,
										attributes: ['id', 'name', 'description', 'priceModifier', 'sortOrder'],
									},
								],
							},
						],
					},
				],
				order: [
					[{ model: ProductSize, as: 'sizes' }, 'priceModifier', 'ASC'],
					[{ model: ProductCustomization, as: 'customizations' }, 'sortOrder', 'ASC'],
				],
			});

			if (!productResult) {
				res.status(404).json({ error: 'Producto no encontrado' });
				return;
			}

			const product = productResult.get({ plain: true });

			// Formatear displayPrice (igual que el frontend espera)
			product.sizes = product.sizes?.map((s: any) => ({
				...s,
				displayPrice: parseFloat(s.priceModifier) === 0 ? 'Base' : `+S/ ${parseFloat(s.priceModifier).toFixed(2)}`,
			}));

			product.customizations = product.customizations?.map((c: any) => ({
				...c,
				customizationCategory: {
					...c.customizationCategory,
					options: c.customizationCategory?.options?.map((o: any) => ({
						...o,
						displayPrice: parseFloat(o.priceModifier) === 0 ? 'Incluido' : `+S/ ${parseFloat(o.priceModifier).toFixed(2)}`,
					})),
				},
			}));

			reportCache.set(cacheKey, product, 300); // 5 min
			res.json(product);
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Error al obtener producto' });
		}
	};

	// ==========================================
	// ADMIN: Obtiene TODO (Activos e Inactivos)
	// ==========================================
	static getAdminProducts = async (req: Request, res: Response) => {
		const cacheKey = 'admin_products_list';
		const cachedData = reportCache.get(cacheKey);

		try {
			if (cachedData) return res.json(cachedData);

			const products = await Product.findAll({
				include: [
					{ model: Category, as: 'category', attributes: ['id', 'name'] },
					{
						model: ProductSize,
						as: 'sizes',
						required: false,
						attributes: ['id', 'sizeId', 'priceModifier', 'isActive'],
						include: [{ model: Size, as: 'size', attributes: ['id', 'name', 'description', 'volume', 'basePriceModifier'] }],
					},
				],
				order: [['createdAt', 'DESC']],
			});

			const productsWithSizeCount = products.map((prod) => ({
				...prod.toJSON(),
				sizeCount: prod.sizes?.length || 0,
			}));

			reportCache.set(cacheKey, productsWithSizeCount);
			res.json(productsWithSizeCount);
		} catch (error) {
			console.error('Error en getAdminProducts:', error);
			res.status(500).json({ error: 'Error al obtener productos' });
		}
	};

	// ==========================================
	// ADMIN: Detalle por ID (para el panel)
	// ==========================================
	static getProductById = async (req: Request, res: Response) => {
		const { id } = req.params;
		const cacheKey = `product_detail_${id}`;
		const cachedProduct = reportCache.get(cacheKey);

		try {
			if (cachedProduct) return res.json(cachedProduct);

			const productResult = await Product.findOne({
				where: { id },
				include: [
					{ model: Category, as: 'category', attributes: ['id', 'name'] },
					{
						model: ProductSize,
						as: 'sizes',
						required: false,
						attributes: ['id', 'sizeId', 'priceModifier'],
					},
					{
						model: ProductCustomization,
						as: 'customizations',
						required: false,
						include: [
							{
								model: CustomizationCategory,
								as: 'customizationCategory',
								required: false,
								include: [{ model: CustomizationOption, as: 'options', required: false }],
							},
						],
					},
				],
				order: [
					[{ model: ProductSize, as: 'sizes' }, 'priceModifier', 'ASC'],
					[{ model: ProductCustomization, as: 'customizations' }, 'sortOrder', 'ASC'],
				],
			});

			if (!productResult) {
				res.status(404).json({ error: 'Producto no encontrado' });
				return;
			}

			const product = productResult.get({ plain: true });
			reportCache.set(cacheKey, product);
			res.json(product);
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Error al obtener producto' });
		}
	};

	// ==========================================
	// ADMIN: Crear producto
	// ==========================================
	static createProduct = async (req: Request, res: Response) => {
		const { name, description, basePrice, stock, categoryId } = req.body;

		try {
			if (!req.file) {
				res.status(400).json({ error: 'La imagen es obligatoria' });
				return;
			}

			const category = await Category.findByPk(categoryId);
			if (!category) {
				res.status(404).json({ error: 'Categoría no encontrada' });
				return;
			}

			const existingProduct = await Product.findOne({ where: { name: name.trim(), categoryId } });
			if (existingProduct) {
				res.status(409).json({ error: 'Ya existe un producto con ese nombre en esta categoría' });
				return;
			}

			if (basePrice < 0 || stock < 0) {
				res.status(400).json({ error: 'Valores numéricos inválidos' });
				return;
			}

			const imageResult = await uploadImage(req.file, 'inkari/products');

			// ← Generar slug automáticamente
			const slug = await generateUniqueSlug(name.trim());

			const product = await Product.create({
				name: name.trim(),
				slug, // ← aquí
				description: description?.trim(),
				basePrice,
				stock,
				image: imageResult.url,
				categoryId,
				isActive: true,
			});

			clearProductCache(product.id, categoryId);
			await logActivity('PRODUCTO_CREADO', `El administrador creó el producto: ${product.name}`, req.user.id);
			res.status(201).json({ message: 'Producto creado exitosamente', product });
		} catch (error: any) {
			console.error(error);
			if (error.name === 'SequelizeUniqueConstraintError') {
				res.status(409).json({ error: 'Ya existe un producto con ese nombre' });
			} else {
				res.status(500).json({ error: 'Error al crear producto' });
			}
		}
	};

	// ==========================================
	// ADMIN: Actualizar producto
	// ==========================================
	static updateProduct = async (req: Request, res: Response) => {
		const { id } = req.params;
		const { name, description, basePrice, stock, categoryId, isActive } = req.body;

		try {
			const product = await Product.findByPk(id);
			if (!product) {
				res.status(404).json({ error: 'Producto no encontrado' });
				return;
			}

			const previousCategoryId = product.categoryId;
			const oldSlug = product.slug;

			let newImageUrl = product.image;
			if (req.file) {
				if (product.image) {
					const publicId = extractPublicId(product.image);
					if (publicId) await deleteImage(publicId).catch(console.error);
				}
				const imageResult = await uploadImage(req.file, 'inkari/products');
				newImageUrl = imageResult.url;
			}

			// ← Regenerar slug si cambió el nombre
			const newName = name?.trim() || product.name;
			const newSlug = newName !== product.name ? await generateUniqueSlug(newName, Number(id)) : product.slug;

			await product.update({
				name: newName,
				slug: newSlug, // ← aquí
				description: description?.trim() || product.description,
				basePrice: basePrice ?? product.basePrice,
				stock: stock ?? product.stock,
				image: newImageUrl,
				categoryId: categoryId ?? product.categoryId,
				isActive: isActive !== undefined ? String(isActive) === 'true' : product.isActive,
			});

			// Invalidar caché del slug viejo y nuevo
			if (oldSlug) reportCache.del(`product_slug_${oldSlug}`);
			if (newSlug && newSlug !== oldSlug) reportCache.del(`product_slug_${newSlug}`);

			clearProductCache(id, categoryId || previousCategoryId);
			if (categoryId && categoryId !== previousCategoryId) {
				reportCache.del(`products_cat_${previousCategoryId}`);
			}

			await logActivity('PRODUCTO_ACTUALIZADO', `Producto actualizado: ${product.name}`, req.user.id);
			res.json({ message: 'Producto actualizado', product });
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Error al actualizar producto' });
		}
	};

	// ==========================================
	// ADMIN: Desactivar producto (soft delete)
	// ==========================================
	static deleteProduct = async (req: Request, res: Response) => {
		const { id } = req.params;
		try {
			const product = await Product.findByPk(id);
			if (!product) {
				res.status(404).json({ error: 'Producto no encontrado' });
				return;
			}

			product.isActive = false;
			await product.save();

			// Invalidar caché del slug también
			if (product.slug) reportCache.del(`product_slug_${product.slug}`);
			clearProductCache(id, product.categoryId);

			await logActivity('PRODUCTO_ELIMINADO', `Producto desactivado: ${product.name}`, req.user.id);
			res.json({ message: 'Producto desactivado' });
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Error al eliminar producto' });
		}
	};

	// ==========================================
	// PÚBLICO: Productos populares
	// ==========================================
	static getPopularProducts = async (req: Request, res: Response) => {
		const cacheKey = 'popular_products_top3';
		const cachedData = reportCache.get(cacheKey);

		try {
			if (cachedData) return res.status(200).json(cachedData);

			const popularItems = await OrderItem.findAll({
				attributes: ['productId', [Sequelize.fn('SUM', Sequelize.col('quantity')), 'totalSales']],
				include: [{ model: Order, where: { status: 'pagado' }, attributes: [] }],
				group: ['productId'],
				order: [[Sequelize.literal('"totalSales"'), 'DESC']],
				limit: 3,
				raw: true,
			});

			const includeOptions = [
				{ model: Category, as: 'category', attributes: ['id', 'name'] },
				{
					model: ProductSize,
					as: 'sizes',
					where: { isActive: true },
					required: false,
					include: [{ model: Size, as: 'size', attributes: ['id', 'name', 'volume'] }],
				},
				{
					model: ProductCustomization,
					as: 'customizations',
					include: [
						{
							model: CustomizationCategory,
							as: 'customizationCategory',
							include: [
								{
									model: CustomizationOption,
									as: 'options',
									where: { isActive: true },
									required: false,
								},
							],
						},
					],
				},
			];

			let productsResult;

			if (popularItems.length > 0) {
				const productIds = popularItems.map((item: any) => item.productId);
				productsResult = await Product.findAll({
					where: { id: productIds, isActive: true },
					include: includeOptions,
				});
				productsResult.sort((a, b) => productIds.indexOf(a.id) - productIds.indexOf(b.id));
			} else {
				productsResult = await Product.findAll({
					where: { isActive: true },
					limit: 3,
					include: includeOptions,
					order: [['createdAt', 'DESC']],
				});
			}

			const products = productsResult.map((p) => p.get({ plain: true }));
			reportCache.set(cacheKey, products);
			res.status(200).json(products);
		} catch (error) {
			console.error('ERROR_POPULAR_PRODUCTS:', error);
			res.status(500).json({ error: 'Error al obtener productos populares' });
		}
	};
}
