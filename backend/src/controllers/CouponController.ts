import { Request, Response } from 'express';
import { Coupon } from '../models';
import { logActivity } from '../utils/logger';

export class CouponController {
	static createCoupon = async (req: Request, res: Response) => {
		try {
			const { code, type, value, expirationDate, usageLimit, minPurchaseAmount, maxDiscountAmount } = req.body;
			const upperCode = code.toUpperCase();

			// Validación: El valor del cupón no puede ser 0 o negativo
			if (value <= 0) {
				res.status(400).json({ error: 'El valor del descuento debe ser mayor a 0.' });
				return;
			}

			// Validación: Si es porcentaje, no puede ser mayor a 100%
			if (type === 'percentage' && value > 100) {
				res.status(400).json({ error: 'El porcentaje de descuento no puede superar el 100%.' });
				return;
			}

			// Validación: El tope máximo (maxDiscountAmount) no debería ser menor que el valor fijo
			if (type === 'fixed' && maxDiscountAmount && value > maxDiscountAmount) {
				res.status(400).json({
					error: 'El tope máximo de descuento no puede ser menor que el valor fijo del cupón.',
				});
				return;
			}

			const existing = await Coupon.findOne({ where: { code: upperCode } });
			if (existing) {
				res.status(400).json({ error: 'El código de cupón ya existe.' });
				return;
			}

			const coupon = await Coupon.create({
				code: upperCode,
				type, // 'percentage' | 'fixed'
				value,
				expirationDate,
				usageLimit: usageLimit || null,
				isActive: true,
				minPurchaseAmount: minPurchaseAmount || 0,
				maxDiscountAmount: maxDiscountAmount || null,
			});

			await logActivity(
				'CUPON_CREADO',
				`Nuevo cupón: ${upperCode} (${type === 'percentage' ? value + '%' : 'S/ ' + value})`,
				req.user.id,
			);

			res.status(201).json({ message: 'Cupón creado con éxito', coupon });
		} catch (error) {
			res.status(500).json({ error: 'Error al crear el cupón' });
		}
	};

	/**
	 * Valida un cupón para el carrito de compras (Llamado desde el Frontend del cliente)
	 */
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

			// Validar límite de usos
			if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
				res.status(400).json({ valid: false, message: 'Este cupón ha agotado su límite de usos.' });
				return;
			}

			// Validar fecha de expiración
			if (coupon.expirationDate && new Date(coupon.expirationDate) < new Date()) {
				res.status(400).json({ valid: false, message: 'Este cupón ha expirado.' });
				return;
			}

			// Validar Compra Mínima
			if (subtotal < coupon.minPurchaseAmount) {
				res.status(400).json({
					valid: false,
					message: `La compra mínima para este cupón es de S/ ${Number(coupon.minPurchaseAmount).toFixed(2)}`,
				});
				return;
			}

			// Calcular descuento
			let discount = 0;
			if (coupon.type === 'percentage') {
				discount = subtotal * (Number(coupon.value) / 100);
				// Aplicar tope de descuento si existe
				if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
					discount = coupon.maxDiscountAmount;
				}
			} else {
				discount = Number(coupon.value);
			}

			// Asegurar que el descuento no supere al subtotal
			const finalDiscount = Math.min(discount, subtotal);

			res.json({
				valid: true,
				code: coupon.code,
				discount: parseFloat(finalDiscount.toFixed(2)),
				finalTotal: parseFloat(Math.max(0, subtotal - finalDiscount).toFixed(2)),
			});
		} catch (error) {
			res.status(500).json({ error: 'Error al validar el cupón' });
		}
	};

	static getAllCoupons = async (req: Request, res: Response) => {
		try {
			const coupons = await Coupon.findAll({ order: [['createdAt', 'DESC']] });

			const enhancedCoupons = coupons.map((coupon) => {
				const isExpired = coupon.expirationDate && new Date(coupon.expirationDate) < new Date();
				const isExhausted = coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit;

				// Generamos un estado calculado para facilitar el trabajo al Frontend
				let calculatedStatus = 'ACTIVO';
				if (!coupon.isActive) calculatedStatus = 'INACTIVO';
				if (isExpired) calculatedStatus = 'EXPIRADO';
				if (isExhausted) calculatedStatus = 'AGOTADO';

				return {
					...coupon.get({ plain: true }),
					calculatedStatus,
				};
			});

			res.json(enhancedCoupons);
		} catch (error) {
			res.status(500).json({ error: 'Error al obtener la lista de cupones' });
		}
	};

	static toggleCouponStatus = async (req: Request, res: Response) => {
		try {
			const coupon = await Coupon.findByPk(req.params.id);
			if (!coupon) {
				res.status(404).json({ error: 'Cupón no encontrado' });
				return;
			}
			coupon.isActive = !coupon.isActive;
			await coupon.save();

			await logActivity(
				coupon.isActive ? 'CUPON_ACTUALIZADO' : 'CUPON_DESACTIVADO',
				`Cupón ${coupon.code} ${coupon.isActive ? 'activado' : 'desactivado'}`,
				req.user.id,
			);

			res.json({ message: `Cupón ${coupon.isActive ? 'activado' : 'desactivado'}`, coupon });
		} catch (error) {
			res.status(500).json({ error: 'Error al cambiar estado' });
		}
	};

	static updateCoupon = async (req: Request, res: Response) => {
		try {
			const coupon = await Coupon.findByPk(req.params.id);
			if (!coupon) {
				res.status(404).json({ error: 'Cupón no encontrado' });
				return;
			}

			const { code, type, value, expirationDate, usageLimit, minPurchaseAmount, maxDiscountAmount } = req.body;
			const upperCode = code.toUpperCase();

			// Validaciones (mismas que en create)
			if (value <= 0) {
				res.status(400).json({ error: 'El valor del descuento debe ser mayor a 0.' });
				return;
			}
			if (type === 'percentage' && value > 100) {
				res.status(400).json({ error: 'El porcentaje de descuento no puede superar el 100%.' });
				return;
			}
			if (type === 'fixed' && maxDiscountAmount && value > maxDiscountAmount) {
				res.status(400).json({ error: 'El tope máximo de descuento no puede ser menor que el valor fijo del cupón.' });
				return;
			}

			// Verificar que el nuevo código no exista en OTRO cupón
			if (upperCode !== coupon.code) {
				const existing = await Coupon.findOne({ where: { code: upperCode } });
				if (existing) {
					res.status(400).json({ error: 'Ya existe un cupón con ese código.' });
					return;
				}
			}

			await coupon.update({
				code: upperCode,
				type,
				value,
				expirationDate,
				usageLimit: usageLimit || null,
				minPurchaseAmount: minPurchaseAmount || 0,
				maxDiscountAmount: maxDiscountAmount || null,
			});

			await logActivity(
				'CUPON_ACTUALIZADO',
				`Cupón editado: ${upperCode} (${type === 'percentage' ? value + '%' : 'S/ ' + value})`,
				req.user.id,
			);

			res.json({ message: 'Cupón actualizado con éxito', coupon });
		} catch (error) {
			res.status(500).json({ error: 'Error al actualizar el cupón' });
		}
	};

	static deleteCoupon = async (req: Request, res: Response) => {
		try {
			const coupon = await Coupon.findByPk(req.params.id);
			if (!coupon) {
				res.status(404).json({ error: 'El cupón no existe' });
				return;
			}
			const codeSaved = coupon.code;
			await coupon.destroy();
			await logActivity('CUPON_ELIMINADO', `Eliminación del cupón: ${codeSaved}`, req.user.id);

			res.json({ message: 'Cupón eliminado correctamente' });
		} catch (error) {
			res.status(500).json({ error: 'No se pudo eliminar el cupón' });
		}
	};
}
