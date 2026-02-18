'use client';

import { useState, useMemo, useCallback } from 'react';
import { ProductDetail } from '../types/menu';

interface UseProductCustomizationClientProps {
	product: ProductDetail | null;
}

export const useProductCustomizationClient = ({ product }: UseProductCustomizationClientProps) => {
	const [selectedSizeId, setSelectedSizeId] = useState<number | null>(null);
	const [selectedOptions, setSelectedOptions] = useState<Record<number, number[]>>({});
	const [quantity, setQuantity] = useState(1);

	// CÁLCULO DE PRECIO TOTAL
	const calculatedPrice = useMemo(() => {
		if (!product) return 0;

		let total = Number(product.basePrice) || 0;

		// Sumar modificador de tamaño
		if (selectedSizeId && product.sizes) {
			const sizeRelation = product.sizes.find((s) => s.id === selectedSizeId);
			if (sizeRelation) {
				total += Number(sizeRelation.priceModifier) || 0;
			}
		}

		// Sumar modificadores de personalización (extras)
		Object.entries(selectedOptions).forEach(([custId, optionIds]) => {
			const customization = product.customizations?.find((c) => c.id === Number(custId));
			if (customization) {
				optionIds.forEach((optId) => {
					const option = customization.customizationCategory.options.find((o) => o.id === optId);
					if (option) {
						total += Number(option.priceModifier) || 0;
					}
				});
			}
		});

		return total * quantity;
	}, [product, selectedSizeId, selectedOptions, quantity]);

	// SELECCIÓN DE OPCIONES
	const toggleOption = useCallback(
		(customizationId: number, optionId: number, selectionType: 'single' | 'multiple', maxSelections?: number) => {
			setSelectedOptions((prev) => {
				const current = prev[customizationId] || [];

				if (selectionType === 'single') {
					return { ...prev, [customizationId]: [optionId] };
				} else {
					if (current.includes(optionId)) {
						return { ...prev, [customizationId]: current.filter((id) => id !== optionId) };
					} else {
						if (maxSelections && current.length >= maxSelections) return prev;
						return { ...prev, [customizationId]: [...current, optionId] };
					}
				}
			});
		},
		[],
	);

	// VALIDACIÓN PARA HABILITAR BOTÓN
		// VALIDACIÓN PARA HABILITAR BOTÓN
	const canAddToCart = useMemo(() => {
		if (!product) return false;

		// Obligatorio elegir tamaño si el producto tiene opciones de tamaño
		if (product.sizes && product.sizes.length > 0 && !selectedSizeId) {
			return false;
		}

		// Validar categorías y sus restricciones de MÍNIMO
		if (product.customizations) {
			for (const cust of product.customizations) {
				const selected = selectedOptions[cust.id] || [];
				const category = cust.customizationCategory;
				
				// Accedemos a minSelections (asegúrate de que venga en tu tipo de datos)
				// Si no existe, asumimos 0.
				const min = (category as any).minSelections || 0;

				if (category.isRequired) {
					// Si es obligatoria:
					// Debe tener al menos 'min' selecciones. 
					// Si 'min' es 0, al menos 1 (porque es required).
					const requiredMin = min > 0 ? min : 1;
					if (selected.length < requiredMin) return false;
				} else {
					// Si NO es obligatoria (opcional):
					// Si el usuario decidió seleccionar algo (length > 0), 
					// DEBE cumplir con el mínimo si existe.
					// Ejemplo: "Salsas (Opcional, min 2)". Si elijo 1, es inválido. Si elijo 0, es válido.
					if (selected.length > 0 && min > 0) {
						if (selected.length < min) return false;
					}
				}
			}
		}

		return quantity > 0;
	}, [product, selectedSizeId, selectedOptions, quantity]);

	const incrementQuantity = useCallback(() => setQuantity((prev) => prev + 1), []);
	const decrementQuantity = useCallback(() => setQuantity((prev) => (prev > 1 ? prev - 1 : 1)), []);
	const reset = useCallback(() => {
		setSelectedSizeId(null);
		setSelectedOptions({});
		setQuantity(1);
	}, []);

	// PREPARACIÓN DE DATA PARA EL CARRITO
	const getCartItemData = useCallback(() => {
		if (!product) return null;

		// Buscamos en la relación para obtener el nombre real
		const selectedSizeRelation = product.sizes?.find((s) => s.id === selectedSizeId);

		const customizations = (product.customizations || [])
			.map((cust) => {
				const selectedOptionIds = selectedOptions[cust.id] || [];
				const options = selectedOptionIds
					.map((optId) => {
						const opt = cust.customizationCategory.options.find((o) => o.id === optId);
						return opt
							? {
									optionId: opt.id,
									optionName: opt.name,
									priceModifier: opt.priceModifier,
								}
							: null;
					})
					.filter((opt): opt is { optionId: number; optionName: string; priceModifier: string | number } => opt !== null);

				return options.length > 0
					? {
							categoryId: cust.id,
							categoryName: cust.customizationCategory.name,
							options,
						}
					: null;
			})
			.filter(Boolean);

		return {
			productId: product.id,
			productName: product.name,
			basePrice: product.basePrice,
			quantity,
			image: product.image,
			selectedSize: selectedSizeRelation
				? {
						sizeId: selectedSizeRelation.id, // ID de la tabla product_sizes
						sizeName: selectedSizeRelation.size.name,
						priceModifier: selectedSizeRelation.priceModifier,
					}
				: undefined,
			customizations,
			totalPrice: calculatedPrice / quantity, // Precio unitario con extras
		};
	}, [product, selectedSizeId, selectedOptions, quantity, calculatedPrice]);

	return {
		selectedSizeId,
		setSelectedSizeId,
		selectedOptions,
		toggleOption,
		quantity,
		setQuantity,
		incrementQuantity,
		decrementQuantity,
		calculatedPrice,
		canAddToCart,
		reset,
		getCartItemData,
	};
};
