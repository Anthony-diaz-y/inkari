import {
	CreditCard,
	ShoppingCart,
	Tag,
	Trash2,
	AlertCircle,
	PlusCircle,
	RefreshCcw,
	UserPlus,
	Package,
	Edit3,
	Ban,
	RotateCcw,
	ShieldCheck,
	ShieldAlert,
	Sparkles,
	LayoutList,
	Archive,
} from 'lucide-react';

export const activityConfig = {
	// --- FINANZAS Y VENTAS ---
	PAGO_RECIBIDO: { icon: CreditCard, color: 'bg-green-500' },
	NUEVA_ORDEN: { icon: ShoppingCart, color: 'bg-blue-600' },
	ORDEN_ACTUALIZADA: { icon: Edit3, color: 'bg-blue-400' },
	ORDEN_CANCELADA: { icon: Ban, color: 'bg-slate-500' },
	ORDEN_REEMBOLSADA: { icon: RotateCcw, color: 'bg-rose-500' },
	ORDEN_RESTOCKEADA: { icon: RefreshCcw, color: 'bg-emerald-600' },

	// --- PRODUCTOS ---
	PRODUCTO_CREADO: { icon: PlusCircle, color: 'bg-cyan-600' },
	PRODUCTO_ACTUALIZADO: { icon: RefreshCcw, color: 'bg-amber-500' },
	PRODUCTO_ELIMINADO: { icon: Trash2, color: 'bg-red-600' },
	STOCK_AGOTADO: { icon: Package, color: 'bg-orange-600 font-bold animate-pulse' },

	// --- USUARIOS Y ROLES ---
	NUEVO_USUARIO: { icon: UserPlus, color: 'bg-indigo-500' },
	ROL_CREADO: { icon: ShieldCheck, color: 'bg-violet-600' },
	ROL_ACTUALIZADO: { icon: Edit3, color: 'bg-violet-400' },
	ROL_ELIMINADO: { icon: ShieldAlert, color: 'bg-red-700' },

	// --- CUPONES ---
	CUPON_CREADO: { icon: Tag, color: 'bg-orange-500' },
	CUPON_ACTUALIZADO: { icon: Edit3, color: 'bg-amber-400' },
	CUPON_ELIMINADO: { icon: Trash2, color: 'bg-red-500' },
	CUPON_DESACTIVADO: { icon: Ban, color: 'bg-gray-400' },
	CUPON_AGOTADO: { icon: AlertCircle, color: 'bg-rose-600' },

	// --- INTELIGENCIA ARTIFICIAL (Inkari AI) ---
	IA_AUTO_GENERATED: { icon: Sparkles, color: 'bg-purple-600' },
	IA_REFRESH_MANUAL: { icon: RefreshCcw, color: 'bg-purple-400' },

	// --- CATEGORÍAS (Estilo Inkari) ---
	CATEGORIA_CREADA: { icon: LayoutList, color: 'bg-[#5B3C29]' }, // Marrón Inkari
	CATEGORIA_ACTUALIZADA: { icon: Edit3, color: 'bg-[#857162]' },
	CATEGORIA_ELIMINADA: { icon: Archive, color: 'bg-red-800' },
	CATEGORIA_DESACTIVADA: { icon: Ban, color: 'bg-stone-400' },
};
