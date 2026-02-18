'use client';

import Footer from '@/modules/home/components/Footer';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

interface LegalLayoutProps {
	title: string;
	subtitle: string;
	lastUpdated?: string;
	icon: ReactNode;
	children: ReactNode;
}

export function LegalLayout({ title, subtitle, lastUpdated, icon, children }: LegalLayoutProps) {
	return (
		<div className="min-h-screen bg-background">
			{/* Hero */}
			<div className="relative bg-[var(--color-irish)] overflow-hidden">
				<div
					className="absolute inset-0 opacity-10"
					style={{
						backgroundImage: `radial-gradient(circle at 20% 50%, var(--color-reno) 0%, transparent 50%),
						radial-gradient(circle at 80% 20%, var(--color-beaver) 0%, transparent 40%)`,
					}}
				/>
				<div className="relative max-w-4xl mx-auto px-4 py-14 sm:py-20">
					{/* Breadcrumb */}
					<nav className="flex items-center gap-1.5 text-[var(--color-spanish)]/70 text-xs mb-6">
						<Link href="/" className="hover:text-[var(--color-spanish)] transition-colors">
							Inicio
						</Link>
						<ChevronRight size={12} />
						<span className="text-[var(--color-spanish)]">{title}</span>
					</nav>

					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5 }}
						className="flex items-start gap-4"
					>
						<div className="flex-shrink-0 p-3 rounded-2xl bg-white/10 text-[var(--color-spanish)]">{icon}</div>
						<div>
							<h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">{title}</h1>
							<p className="text-[var(--color-spanish)]/80 mt-1.5 text-sm">{subtitle}</p>
							{lastUpdated && <p className="text-[var(--color-spanish)]/50 text-xs mt-2">Última actualización: {lastUpdated}</p>}
						</div>
					</motion.div>
				</div>
			</div>

			{/* Content */}
			<div className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
				<motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
					{children}
				</motion.div>
			</div>
			<Footer />
		</div>
	);
}

/* ── Bloques reutilizables dentro del contenido ── */

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="mb-8">
			<h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
				<span className="w-1 h-4 rounded-full bg-[var(--color-reno)] inline-block" />
				{title}
			</h2>
			<div className="text-muted-foreground text-sm leading-relaxed space-y-2 pl-3">{children}</div>
		</section>
	);
}

export function LegalHighlight({ children }: { children: ReactNode }) {
	return (
		<div className="bg-[var(--color-spanish)]/20 border border-[var(--color-spanish)]/40 rounded-xl px-4 py-3 text-sm text-foreground my-4">
			{children}
		</div>
	);
}
