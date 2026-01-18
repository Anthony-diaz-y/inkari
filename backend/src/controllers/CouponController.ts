// CouponController.ts
import { Request, Response } from 'express';
import { Coupon } from '../models';
import { logActivity } from '../utils/logger';

export class CouponController {
	static createCoupon = async (req: Request, res: Response) => {
		try {
			const { code, type, value, expirationDate, usageLimit } = req.body;

			// Convertir código a mayúsculas para evitar errores
			const upperCode = code.toUpperCase();

			const existing = await Coupon.findOne({ where: { code: upperCode } });
			if (existing) {
				res.status(400).json({ error: 'El código de cupón ya existe.' });
				return;
			}

			const coupon = await Coupon.create({
				code: upperCode,
				type, // 'percentage' o 'fixed'
				value,
				expirationDate,
				usageLimit,
				isActive: true,
			});

			await logActivity(
				'CUPON_CREADO',
				`Se creó un nuevo cupón: ${upperCode} (${type === 'percentage' ? value + '%' : '$' + value})`,
				req.user?.id,
			);

			res.status(201).json({ message: 'Cupón creado con éxito', coupon });
		} catch (error) {
			res.status(500).json({ error: 'Error al crear el cupón' });
		}
	};
	static validateCoupon = async (req: Request, res: Response) => {
		try {
			const { code, subtotal } = req.body;

			const coupon = await Coupon.findOne({
				where: { code: code.toUpperCase(), isActive: true },
			});

			if (!coupon) {
				res.status(404).json({ valid: false, message: 'Cupón no válido o inexistente' });
				return;
			}

			// Validar si el cupón alcanzó su límite de usos
			if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
				res.status(400).json({
					valid: false,
					message: 'Este cupón ha agotado su límite de usos disponibles.',
				});
				return;
			}

			// Validar fecha
			if (coupon.expirationDate && new Date(coupon.expirationDate) < new Date()) {
				res.status(400).json({ valid: false, message: 'Este cupón ha expirado' });
				return;
			}

			let discount = 0;
			if (coupon.type === 'percentage') {
				discount = subtotal * (Number(coupon.value) / 100);
			} else {
				discount = Number(coupon.value);
			}

			res.json({
				valid: true,
				code: coupon.code,
				discount: parseFloat(discount.toFixed(2)),
				finalTotal: Math.max(0, subtotal - discount),
			});
		} catch (error) {
			res.status(500).json({ error: 'Error al validar el cupón' });
		}
	};

	static getAllCoupons = async (req: Request, res: Response) => {
		try {
			const coupons = await Coupon.findAll({
				order: [['createdAt', 'DESC']], // Los más nuevos primero
			});

			const enhancedCoupons = coupons.map((coupon) => {
				const isExpired = coupon.expirationDate && new Date(coupon.expirationDate) < new Date();
				return {
					...coupon.get({ plain: true }),
					status: isExpired ? 'EXPIRADO' : coupon.isActive ? 'ACTIVO' : 'INACTIVO',
				};
			});

			res.json(enhancedCoupons);
		} catch (error) {
			console.error('Error al obtener cupones:', error);
			res.status(500).json({ error: 'Error al obtener la lista de cupones' });
		}
	};

	static toggleCouponStatus = async (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			const coupon = await Coupon.findByPk(id);

			if (!coupon) {
				res.status(404).json({ error: 'Cupón no encontrado' });
				return;
			}

			coupon.isActive = !coupon.isActive;
			await coupon.save();

			res.json({ message: `Cupón ${coupon.isActive ? 'activado' : 'desactivado'} con éxito`, coupon });
		} catch (error) {
			res.status(500).json({ error: 'Error al cambiar estado del cupón' });
		}
	};

	static deleteCoupon = async (req: Request, res: Response) => {
		try {
			const { id } = req.params;

			const coupon = await Coupon.findByPk(id);

			if (!coupon) {
				res.status(404).json({ error: 'El cupón no existe.' });
				return;
			}

			// Eliminación física de la base de datos
			await coupon.destroy();

			// Opcional: Registrar la actividad para el Dashboard
			await logActivity('CUPON_ELIMINADO', `El administrador eliminó el cupón: ${coupon.code}`, req.user.id);

			res.json({ message: 'Cupón eliminado correctamente' });
		} catch (error) {
			console.error('Error al eliminar cupón:', error);
			res.status(500).json({ error: 'No se pudo eliminar el cupón' });
		}
	};
}
