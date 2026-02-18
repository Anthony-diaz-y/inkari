import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { sileo } from 'sileo';
import { Check, Trash } from 'lucide-react';

export interface CartItem {
	id: string;
	productId: number;
	name: string;
	image: string;
	price: number; // Precio final calculado (base + size + extras)
	quantity: number;
	sizeId: number | null;
	sizeName: string;
	customizations: Array<{
		id: number;
		name: string;
		priceModifier: number;
	}>;
}

interface CartState {
	items: CartItem[];
	isAdding: boolean;
	addItem: (item: CartItem) => void;
	removeItem: (cartItemId: string) => void;
	updateQuantity: (cartItemId: string, quantity: number) => void;
	clearCart: () => void;
	getTotalItems: () => number;
	getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
	persist(
		(set, get) => ({
			items: [],
			isAdding: false,

			addItem: (newItem) => {
				set({ isAdding: true });

				const currentItems = get().items;
				// Buscamos si ya existe exactamente la misma combinación
				const existingItemIndex = currentItems.findIndex((item) => item.id === newItem.id);

				if (existingItemIndex > -1) {
					const updatedItems = [...currentItems];
					updatedItems[existingItemIndex].quantity += newItem.quantity;
					set({ items: updatedItems, isAdding: false });
					sileo.success({
						title: '¡Genial!',
						description: `Has agregado ${newItem.quantity} más de ${newItem.name} al carrito.`,
						icon: <Check />,
					});
				} else {
					set({ items: [...currentItems, newItem], isAdding: false });
					sileo.success({ title: '¡Genial!', description: `Has agregado ${newItem.name} al carrito.`, icon: <Check /> });
				}
			},

			removeItem: (cartItemId) => {
				const itemToRemove = get().items.find((i) => i.id === cartItemId);
				set({ items: get().items.filter((i) => i.id !== cartItemId) });
				if (itemToRemove)
					sileo.error({ title: '¡Vaya!', description: `Has eliminado ${itemToRemove.name} del carrito.`, icon: <Trash /> });
			},

			updateQuantity: (cartItemId, quantity) => {
				if (quantity <= 0) {
					get().removeItem(cartItemId);
					return;
				}
				set({
					items: get().items.map((i) => (i.id === cartItemId ? { ...i, quantity } : i)),
				});
			},

			clearCart: () => set({ items: [] }),

			getTotalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),

			getSubtotal: () => get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),
		}),
		{ name: 'inkari-cart-storage' },
	),
);
