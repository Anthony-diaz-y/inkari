'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export const HeroSection = () => {
	const router = useRouter();

	return (
		<section className="bg-about relative overflow-hidden">
			<div className="container mx-auto px-6 py-12 md:py-20">
				<div className="grid md:grid-cols-2 gap-12 items-center relative">
					<div className="relative z-10 text-center md:text-left order-2 md:order-1">
						<h2 className="text-5xl md:text-6xl font-black text-primary mb-6 tracking-tight">
						Disfruta tu <span className="text-secondary italic">café</span>
						<br />
						antes de comenzar el día
						</h2>
						
						<p className="text-muted-foreground mb-8 text-base md:text-lg text-justify md:text-left max-w-xl mx-auto md:mx-0">
							Eleva tu energía, mejora tu ánimo y conecta con tus raíces cada mañana con una taza de café Inkari.
						</p>
						<div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
							<Button
								onClick={() => router.push(`/ecommerce/cart`)}
								className="w-full sm:w-auto border-2 border-[#5B3C29] bg-[#5B3C29] hover:bg-white text-white hover:text-black h-13 px-8 text-base rounded-full shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-300 cursor-pointer"
							>
								Ordenar ahora
							</Button>
							<Button
								variant="outline"
								className="w-full sm:w-auto border-2 border-[#5B3C29] hover:bg-[#5B3C29] h-13 px-8 text-base rounded-full hover:scale-105 transition-all duration-300 cursor-pointer"
								onClick={() => router.push(`/ecommerce/menu`)}
							>
								Ver menú
							</Button>
						</div>
					</div>

					{/* Imagen */}
					<div className="relative flex items-center justify-center z-10 order-1 md:order-2">
						<div className="relative w-[280px] h-[280px] sm:w-[350px] sm:h-[350px] md:w-[420px] md:h-[420px] group">
							<div className="absolute inset-0 bg-accent/20 rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-500" />
							<Image
								src="/hero-coffee.jpg"
								width={1000}
								height={1000}
								alt="Taza de café con arte latte"
								className="relative w-full h-full object-cover rounded-full shadow-2xl ring-4 md:ring-8 ring-white/50 group-hover:scale-105 transition-transform duration-500"
							/>

							<Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-foreground border-0 px-4 md:px-8 py-2 md:py-3 shadow-xl text-sm md:text-lg font-bold rounded-full hover:scale-110 transition-transform duration-300 cursor-pointer whitespace-nowrap">
								Cappuccino
							</Badge>

							<Badge className="absolute top-1/4 -right-2 md:-right-6 bg-gradient-to-br from-yellow-400 to-yellow-500 text-coffee-dark border-0 px-3 md:px-5 py-2 md:py-3 shadow-xl font-bold flex items-center gap-1 md:gap-2 rounded-full hover:scale-110 transition-transform duration-300 text-base md:text-xl cursor-pointer">
								4.8 <Star className="h-3 w-3 md:h-5 md:w-5 fill-white text-white" />
							</Badge>

							<Badge className="absolute bottom-10 md:bottom-16 -left-2 md:-left-6 bg-gradient-to-br from-accent to-orange-600 text-white border-0 px-4 md:px-8 py-2 md:py-3 shadow-xl text-base md:text-xl font-bold rounded-full hover:scale-110 transition-transform duration-300 cursor-pointer">
								18K
							</Badge>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};
