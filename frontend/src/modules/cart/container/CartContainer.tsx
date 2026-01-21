'use client';
import { useCartStore } from '../store/cartStore';
import Link from 'next/link';
import { ArrowLeft, ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import Image from 'next/image';

export default function CartContainer() {
	const { items, updateQuantity, removeItem, getSubtotal } = useCartStore();
	const isEmpty = items.length === 0;

	return (
		<div className="min-h-screen bg-white flex flex-col font-poppins">
			{/* Header */}
			<div className="flex items-center p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
				<Link href="/ecommerce/menu" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
					<ArrowLeft className="w-6 h-6 text-gray-700" />
				</Link>
				<h1 className="flex-1 text-center text-2xl font-bold text-gray-800 pr-10">Mi Carrito</h1>
			</div>

			<main className="flex-1 flex flex-col px-4 py-6 max-w-2xl mx-auto w-full">
				{isEmpty ? (
					/* Estado Vacío  */
					<div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-300">
						<div className="mb-8 p-10 bg-gray-50 rounded-full">
							<ShoppingCart size={80} className="text-gray-300" />
						</div>
						<h2 className="text-2xl font-bold text-gray-800 mb-3">Tu carrito está vacío</h2>
						<p className="text-gray-500 mb-8 max-w-xs">¿Antojo de un café? Explora nuestro menú y personaliza tu pedido.</p>
						<Link href="/ecommerce/menu" className="w-full">
							<button className="bg-primary text-white font-bold py-4 px-12 rounded-full w-full shadow-lg active:scale-95 transition-all">
								Ver Menú
							</button>
						</Link>
					</div>
				) : (
					/* Lista de Items */
					<div className="space-y-6">
						<div className="space-y-4">
							{items.map((item) => (
								<div key={item.id} className="flex gap-4 p-4 border border-gray-100 rounded-2xl bg-white shadow-sm">
									<div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
										<Image src={item.image} alt={item.name} fill className="object-cover" />
									</div>

									<div className="flex-1 flex flex-col justify-between">
										<div>
											<div className="flex justify-between items-start">
												<h3 className="font-bold text-gray-800 uppercase text-sm leading-tight">{item.name}</h3>
												<button
													onClick={() => removeItem(item.id)}
													className="text-gray-400 hover:text-red-500 transition-colors"
												>
													<Trash2 size={18} />
												</button>
											</div>
											<p className="text-xs text-gray-500 mt-1">
												{item.sizeName} {item.customizations.length > 0 && `• +${item.customizations.length} extras`}
											</p>
										</div>

										<div className="flex justify-between items-end mt-2">
											<div className="flex items-center gap-3 bg-gray-50 rounded-full px-3 py-1 border border-gray-100">
												<button
													onClick={() => updateQuantity(item.id, item.quantity - 1)}
													className="text-primary hover:bg-gray-200 rounded-full p-1"
												>
													<Minus size={14} />
												</button>
												<span className="font-bold text-sm min-w-[20px] text-center">{item.quantity}</span>
												<button
													onClick={() => updateQuantity(item.id, item.quantity + 1)}
													className="text-primary hover:bg-gray-200 rounded-full p-1"
												>
													<Plus size={14} />
												</button>
											</div>
											<p className="font-bold text-secondary italic">S/ {(item.price * item.quantity).toFixed(2)}</p>
										</div>
									</div>
								</div>
							))}
						</div>

						{/* Resumen de Pago rápido */}
						<div className="mt-10 border-t border-gray-100 pt-6 space-y-4">
							<div className="flex justify-between items-center text-lg font-bold text-primary">
								<span>Total estimado</span>
								<span className="text-2xl italic">S/ {getSubtotal().toFixed(2)}</span>
							</div>

							<Link href="/ecommerce/checkout">
								<button className="w-full bg-primary text-white font-bold py-4 rounded-full shadow-xl hover:bg-primary/95 transition-all active:scale-95 flex items-center justify-center gap-3 mt-4">
									Continuar al pago
								</button>
							</Link>
						</div>
					</div>
				)}
			</main>
		</div>
	);
}
