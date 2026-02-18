import { Request, Response } from 'express';
import { Size, ProductSize } from '../models';
import { clearProductCache } from '../utils/cache';

/**
 * Controlador para gestionar tamaños globales reutilizables
 */
export class SizeController {
	/**
	 * Obtener todos los tamaños globales
	 * GET /api/admin/sizes
	 */
	static getAllSizes = async (req: Request, res: Response) => {
		try {
			const sizes = await Size.findAll({
				order: [
					['sortOrder', 'ASC'],
					['name', 'ASC'],
				],
				include: [
					{
						model: ProductSize,
						as: 'productSizes',
						attributes: ['id', 'productId'],
						required: false,
					},
				],
			});

			// Agregar contador de productos que usan cada tamaño
			const sizesWithCount = sizes.map((size) => ({
				...size.toJSON(),
				productCount: size.productSizes?.length || 0,
			}));

			res.json(sizesWithCount);
		} catch (error) {
			console.error('Error en getAllSizes:', error);
			res.status(500).json({ error: 'Error al obtener tamaños' });
		}
	};

	/**
	 * Obtener un tamaño por ID
	 * GET /api/admin/sizes/:id
	 */
	static getSizeById = async (req: Request, res: Response) => {
		const { id } = req.params;

		try {
			const size = await Size.findByPk(id);

			if (!size) {
				res.status(404).json({ error: 'Tamaño no encontrado' });
				return;
			}

			res.json(size);
		} catch (error) {
			console.error('Error en getSizeById:', error);
			res.status(500).json({ error: 'Error al obtener tamaño' });
		}
	};

	/**
	 * Crear un nuevo tamaño global
	 * POST /api/admin/sizes
	 */
	static createSize = async (req: Request, res: Response) => {
		const { name, description, volume, basePriceModifier, sortOrder } = req.body;

		try {
			// Verificar si ya existe un tamaño con ese nombre
			const existingSize = await Size.findOne({
				where: { name: name.trim() },
			});

			if (existingSize) {
				res.status(409).json({ error: 'Ya existe un tamaño con ese nombre' });
				return;
			}

			const size = await Size.create({
				name: name.trim(),
				description: description?.trim(),
				volume: volume?.trim(),
				basePriceModifier: basePriceModifier || 0,
				sortOrder: sortOrder || 0,
			});
			clearProductCache();
			res.status(201).json({ message: 'Tamaño creado exitosamente', size });
		} catch (error: any) {
			console.error('Error en createSize:', error);

			if (error.name === 'SequelizeUniqueConstraintError') {
				res.status(409).json({ error: 'Ya existe un tamaño con ese nombre' });
			} else {
				res.status(500).json({ error: 'Error al crear tamaño' });
			}
		}
	};

	/**
	 * Actualizar un tamaño global
	 * PUT /api/admin/sizes/:id
	 */
	static updateSize = async (req: Request, res: Response) => {
		const { id } = req.params;
		const { name, description, volume, basePriceModifier, sortOrder, isActive } = req.body;

		try {
			const size = await Size.findByPk(id);

			if (!size) {
				res.status(404).json({ error: 'Tamaño no encontrado' });
				return;
			}

			// Verificar nombre único si se está cambiando
			if (name && name.trim() !== size.name) {
				const existingSize = await Size.findOne({
					where: { name: name.trim() },
				});

				if (existingSize) {
					res.status(409).json({ error: 'Ya existe un tamaño con ese nombre' });
					return;
				}
			}

			// Guardar precio anterior para comparar
			const oldPriceModifier = size.basePriceModifier;

			size.name = name ? name.trim() : size.name;
			size.description = description !== undefined ? description?.trim() : size.description;
			size.volume = volume !== undefined ? volume?.trim() : size.volume;
			size.basePriceModifier = basePriceModifier ?? size.basePriceModifier;
			size.sortOrder = sortOrder ?? size.sortOrder;
			size.isActive = isActive ?? size.isActive;

			await size.save();

			// Si cambió el precio base, actualizar product_sizes que usan el precio por defecto
			if (basePriceModifier !== undefined && basePriceModifier !== oldPriceModifier) {
				// Actualizar solo los product_sizes que tienen el precio anterior no personalizados
				const updated = await ProductSize.update(
					{ priceModifier: basePriceModifier },
					{ 
						where: { 
							sizeId: id,
							priceModifier: oldPriceModifier // Solo los que no fueron personalizados
						} 
					}
				);

				console.log(`Actualizados ${updated[0]} product_sizes con el nuevo precio`);
			}

			clearProductCache(id);

			res.json({ 
				message: 'Tamaño actualizado', 
				size,
				productSizesUpdated: basePriceModifier !== oldPriceModifier 
			});
		} catch (error: any) {
			console.error('Error en updateSize:', error);

			if (error.name === 'SequelizeUniqueConstraintError') {
				res.status(409).json({ error: 'Ya existe un tamaño con ese nombre' });
			} else {
				res.status(500).json({ error: 'Error al actualizar tamaño' });
			}
		}
	};

	/**
	 * Eliminar un tamaño global (soft delete)
	 * DELETE /api/admin/sizes/:id
	 */
	static deleteSize = async (req: Request, res: Response) => {
		const { id } = req.params;

		try {
			const size = await Size.findByPk(id, {
				include: [
					{
						model: ProductSize,
						as: 'productSizes',
					},
				],
			});

			if (!size) {
				res.status(404).json({ error: 'Tamaño no encontrado' });
				return;
			}

			// Verificar si está siendo usado
			if (size.productSizes && size.productSizes.length > 0) {
				res.status(400).json({
					error: `No se puede eliminar. Este tamaño está siendo usado por ${size.productSizes.length} producto(s)`,
				});
				return;
			}

			// Soft delete
			size.isActive = false;
			await size.save();
			clearProductCache(id);
			res.json({ message: 'Tamaño desactivado' });
		} catch (error) {
			console.error('Error en deleteSize:', error);
			res.status(500).json({ error: 'Error al eliminar tamaño' });
		}
	};

	/**
	 * Eliminar permanentemente un tamaño
	 * DELETE /api/admin/sizes/:id/hard
	 */
	static hardDeleteSize = async (req: Request, res: Response) => {
		const { id } = req.params;

		try {
			const size = await Size.findByPk(id, {
				include: [
					{
						model: ProductSize,
						as: 'productSizes',
					},
				],
			});

			if (!size) {
				res.status(404).json({ error: 'Tamaño no encontrado' });
				return;
			}

			if (size.productSizes && size.productSizes.length > 0) {
				res.status(400).json({
					error: 'No se puede eliminar. Este tamaño está siendo usado por productos',
				});
				return;
			}

			await size.destroy();
			clearProductCache(id);

			res.json({ message: 'Tamaño eliminado permanentemente' });
		} catch (error) {
			console.error('Error en hardDeleteSize:', error);
			res.status(500).json({ error: 'Error al eliminar tamaño' });
		}
	};
}