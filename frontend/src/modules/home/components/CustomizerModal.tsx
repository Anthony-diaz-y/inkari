import { useState } from 'react';
import { PopularProduct, ProductSize } from '../types/popular-products.type';

export function CustomizerModal({ product }: { product: PopularProduct }) {
	// Estado para el tamaño seleccionado
	const [selectedSize, setSelectedSize] = useState<ProductSize | null>(product.sizes[0] || null);

	// Estado para los extras seleccionados
	const [selectedOptions, setSelectedOptions] = useState<number[]>([]);

	// Cálculo del precio en tiempo real
	const calculateTotal = () => {
		const base = parseFloat(product.basePrice);
		const sizeExtra = selectedSize ? parseFloat(selectedSize.priceModifier) : 0;

		// Sumamos los modificadores de las opciones elegidas
		const optionsExtra = product.customizations.reduce((acc, cust) => {
			const selectedInThisCategory = cust.customizationCategory.options
				.filter((opt) => selectedOptions.includes(opt.id))
				.reduce((sum, opt) => sum + parseFloat(opt.priceModifier), 0);
			return acc + selectedInThisCategory;
		}, 0);

		return (base + sizeExtra + optionsExtra).toFixed(2);
	};

	return (
		<div>
			{/* Elegir Tamaño */}
			<div className="grid grid-cols-3 gap-2">
				{product.sizes.map((size) => (
					<button
						key={size.id}
						onClick={() => setSelectedSize(size)}
						className={selectedSize?.id === size.id ? 'border-primary' : ''}
					>
						{size.name} (+S/ {size.priceModifier})
					</button>
				))}
			</div>

			{/* Categoría de Personalización */}
			{product.customizations.map((cust) => (
				<div key={cust.customizationCategory.id}>
					<h4>{cust.customizationCategory.name}</h4>
					{cust.customizationCategory.options.map((opt) => (
						<label key={opt.id}>
							<input
								type={cust.customizationCategory.allowMultiple ? 'checkbox' : 'radio'}
								onChange={() => {
									/* Lógica para añadir/quitar selectedOptions */
								}}
							/>
							{opt.name} (+S/ {opt.priceModifier})
						</label>
					))}
				</div>
			))}

			<h3>Total: S/ {calculateTotal()}</h3>
		</div>
	);
}
