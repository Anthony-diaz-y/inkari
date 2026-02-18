'use client';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useCheckoutStore } from '../store/checkoutStore';
import { stores } from '@/modules/store/adapters/StoreData';

import { Clock, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/modules/auth/store/authStore';

const StoreMap = dynamic(() => import('../../store/components/StoreMap'), {
	ssr: false,
	loading: () => <div className="h-full w-full bg-gray-100 animate-pulse flex items-center justify-center">Cargando mapa...</div>,
});

export function StepShipping() {
	const { setStep, updateFormData, formData } = useCheckoutStore();
	const [selectedStoreId, setSelectedStoreId] = useState<number | null>(formData.storeId || null);
	const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

	const selectedStore = stores.find((s) => s.id === selectedStoreId);

	const handleBack = () => {
		// Si no está autenticado, su paso previo fue el 2 (StepGuest)
		// Si está autenticado, su paso previo fue el 1 (StepInfo)
		if (!isAuthenticated) {
			setStep(2);
		} else {
			setStep(1);
		}
	};

	const handleSelect = (id: number) => {
		const store = stores.find((s) => s.id === id);
		setSelectedStoreId(id);
		updateFormData({
			storeId: id,
			pickupStoreName: store?.name,
			pickupAddress: store?.address,
		});
	};

	return (
		<div className="space-y-6 animate-in slide-in-from-right duration-500">
			<header>
				<h3 className="text-2xl font-bold text-primary font-poppins">Elige tu punto de recojo</h3>
				<p className="text-muted-foreground text-sm">Tenemos {stores.length} locales listos para atenderte.</p>
			</header>

			{/* Contenedor Mapa + Lista */}
			<div className="grid grid-cols-1 lg:grid-cols-5 gap-4 h-[500px]">
				{/* Lista de Tiendas */}
				<div className="lg:col-span-2 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
					{stores.map((store) => (
						<div
							key={store.id}
							onClick={() => handleSelect(store.id)}
							className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
								selectedStoreId === store.id
									? 'border-secondary bg-secondary/5 shadow-md'
									: 'border-border bg-card hover:border-beaver'
							}`}
						>
							<h4 className="font-bold text-sm text-primary mb-1 uppercase tracking-tight">{store.name}</h4>
							<p className="text-xs text-muted-foreground flex items-start gap-1 mb-2">
								<MapPin size={14} className="shrink-0 mt-0.5" />
								{store.address}
							</p>
							<div className="text-[10px] bg-spanish/30 text-irish p-2 rounded-md flex items-center gap-2">
								<Clock size={12} />
								<span>
									{store.schedule[0].day}: {store.schedule[0].hours}
								</span>
							</div>
						</div>
					))}
				</div>

				{/* Mapa Interactivo */}
				<div className="lg:col-span-3 rounded-2xl overflow-hidden border border-border shadow-inner relative">
					<StoreMap stores={stores} selectedStoreId={selectedStoreId} onStoreSelect={handleSelect} />
				</div>
			</div>

			{/* Botones */}
			<div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
				<button
					onClick={handleBack}
					className="flex items-center gap-2 text-primary font-bold hover:underline px-4 cursor-pointer"
				>
					<ChevronLeft size={20} /> Volver a mis datos
				</button>

				<button
					disabled={!selectedStoreId}
					onClick={() => setStep(4)}
					className="bg-primary text-white px-10 py-4 rounded-full font-bold shadow-lg disabled:opacity-50 disabled:grayscale transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
				>
					Ir al pago <ChevronRight size={20} />
				</button>
			</div>
		</div>
	);
}
