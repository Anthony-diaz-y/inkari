'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, CheckCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { LegalLayout, LegalHighlight } from '@/shared/ui/legal/LegalLayout';
import { TurnstileWidget, useTurnstile } from '@/shared/ui/turnstile';
import { enviarReclamacionAction } from '@/modules/reclamaciones/actions/reclamacion.action';

export type ReclamacionData = {
	nombres: string;
	apellidos: string;
	tipoDocumento: 'DNI' | 'CE' | 'RUC' | 'Pasaporte';
	numeroDocumento: string;
	email: string;
	telefono: string;
	tipoBien: 'Producto' | 'Servicio';
	descripcionBien: string;
	montoReclamado: string;
	tipoReclamacion: 'Reclamo' | 'Queja';
	descripcion: string;
	pedido: string;
	numeroPedido: string;
};

const INITIAL_FORM: ReclamacionData = {
	nombres: '',
	apellidos: '',
	tipoDocumento: 'DNI',
	numeroDocumento: '',
	email: '',
	telefono: '',
	tipoBien: 'Producto',
	descripcionBien: '',
	montoReclamado: '',
	tipoReclamacion: 'Reclamo',
	descripcion: '',
	pedido: '',
	numeroPedido: '',
};

const FIELD_CLASS =
	'w-full px-3 py-2.5 text-sm rounded-xl border border-border bg-input text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-reno)]/40 focus:border-[var(--color-reno)] transition-all';

const LABEL_CLASS = 'block text-xs font-medium text-foreground mb-1.5';

export default function LibroReclamacionesContainer() {
	const [form, setForm] = useState<ReclamacionData>(INITIAL_FORM);
	const [loading, setLoading] = useState(false);
	const [success, setSuccess] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const { token, onSuccess, onError, onExpire } = useTurnstile();

	const update = (field: keyof ReclamacionData, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!token) {
			setError('Por favor completa la verificación de seguridad.');
			return;
		}

		setLoading(true);
		setError(null);

		try {
			const result = await enviarReclamacionAction({ ...form, turnstileToken: token });

			if (result.error) {
				setError(result.error);
				return;
			}

			setSuccess(true);
			setForm(INITIAL_FORM);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Ocurrió un error. Por favor inténtalo de nuevo.');
		} finally {
			setLoading(false);
		}
	};

	return (
		<LegalLayout
			title="Libro de Reclamaciones"
			subtitle="Canal oficial de reclamos y quejas — Ley N° 29571"
			icon={<BookOpen size={24} />}
		>
			<LegalHighlight>
				<p className="text-xs leading-relaxed">
					Conforme a la <strong>Ley N° 29571 — Código de Protección y Defensa del Consumidor</strong>, Inkari Coffee S.A.C. pone a
					tu disposición este libro de reclamaciones virtual. Tu reclamo o queja será atendido en un plazo máximo de{' '}
					<strong>15 días hábiles</strong>.
				</p>
			</LegalHighlight>

			{/* Diferencia Reclamo vs Queja */}
			<div className="grid sm:grid-cols-2 gap-3 mb-8">
				<div className="bg-[var(--color-reno)]/10 border border-[var(--color-reno)]/25 rounded-xl p-4">
					<p className="text-xs font-semibold text-[var(--color-reno)] mb-1">📋 Reclamo</p>
					<p className="text-xs text-muted-foreground leading-relaxed">
						Disconformidad relacionada con los productos o servicios. Implica una disputa sobre algo que adquiriste.
					</p>
				</div>
				<div className="bg-[var(--color-beaver)]/10 border border-[var(--color-beaver)]/25 rounded-xl p-4">
					<p className="text-xs font-semibold text-[var(--color-beaver)] mb-1">💬 Queja</p>
					<p className="text-xs text-muted-foreground leading-relaxed">
						Malestar o descontento respecto a la atención al cliente o procedimientos, no relacionado directamente con un
						producto.
					</p>
				</div>
			</div>

			{/* Formulario */}
			<AnimatePresence mode="wait">
				{success ? (
					<motion.div
						key="success"
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						className="flex flex-col items-center justify-center py-16 text-center"
					>
						<div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
							<CheckCircle size={32} className="text-green-600" />
						</div>
						<h3 className="text-lg font-semibold text-foreground mb-2">Reclamación registrada</h3>
						<p className="text-sm text-muted-foreground max-w-sm">
							Hemos recibido tu reclamación correctamente. Recibirás un correo de confirmación y te responderemos en un plazo
							máximo de <strong>15 días hábiles</strong>.
						</p>
						<button
							onClick={() => setSuccess(false)}
							className="mt-6 px-5 py-2.5 text-sm font-medium rounded-xl border border-border hover:bg-muted/50 transition-colors"
						>
							Registrar otra reclamación
						</button>
					</motion.div>
				) : (
					<motion.form key="form" onSubmit={handleSubmit} className="space-y-8">
						{/* 1. Datos del consumidor */}
						<fieldset className="space-y-4">
							<legend className="text-sm font-semibold text-foreground pb-2 border-b border-border w-full flex items-center gap-2">
								<span className="w-5 h-5 rounded-full bg-[var(--color-irish)] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
									1
								</span>
								Datos del Consumidor
							</legend>

							<div className="grid sm:grid-cols-2 gap-4">
								<div>
									<label className={LABEL_CLASS}>
										Nombres <span className="text-red-500">*</span>
									</label>
									<input
										required
										type="text"
										className={FIELD_CLASS}
										placeholder="Juan Carlos"
										value={form.nombres}
										onChange={(e) => update('nombres', e.target.value)}
									/>
								</div>
								<div>
									<label className={LABEL_CLASS}>
										Apellidos <span className="text-red-500">*</span>
									</label>
									<input
										required
										type="text"
										className={FIELD_CLASS}
										placeholder="García López"
										value={form.apellidos}
										onChange={(e) => update('apellidos', e.target.value)}
									/>
								</div>
							</div>

							<div className="grid sm:grid-cols-2 gap-4">
								<div>
									<label className={LABEL_CLASS}>
										Tipo de documento <span className="text-red-500">*</span>
									</label>
									<select
										required
										className={FIELD_CLASS}
										value={form.tipoDocumento}
										onChange={(e) => update('tipoDocumento', e.target.value as ReclamacionData['tipoDocumento'])}
									>
										<option value="DNI">DNI</option>
										<option value="CE">Carné de Extranjería</option>
										<option value="RUC">RUC</option>
										<option value="Pasaporte">Pasaporte</option>
									</select>
								</div>
								<div>
									<label className={LABEL_CLASS}>
										Número de documento <span className="text-red-500">*</span>
									</label>
									<input
										required
										type="text"
										className={FIELD_CLASS}
										placeholder="12345678"
										value={form.numeroDocumento}
										onChange={(e) => update('numeroDocumento', e.target.value)}
									/>
								</div>
							</div>

							<div className="grid sm:grid-cols-2 gap-4">
								<div>
									<label className={LABEL_CLASS}>
										Correo electrónico <span className="text-red-500">*</span>
									</label>
									<input
										required
										type="email"
										className={FIELD_CLASS}
										placeholder="juan@correo.com"
										value={form.email}
										onChange={(e) => update('email', e.target.value)}
									/>
								</div>
								<div>
									<label className={LABEL_CLASS}>Teléfono</label>
									<input
										type="tel"
										className={FIELD_CLASS}
										placeholder="999 999 999"
										value={form.telefono}
										onChange={(e) => update('telefono', e.target.value)}
									/>
								</div>
							</div>
						</fieldset>

						{/* 2. Bien contratado */}
						<fieldset className="space-y-4">
							<legend className="text-sm font-semibold text-foreground pb-2 border-b border-border w-full flex items-center gap-2">
								<span className="w-5 h-5 rounded-full bg-[var(--color-irish)] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
									2
								</span>
								Identificación del Bien Contratado
							</legend>

							<div className="grid sm:grid-cols-2 gap-4">
								<div>
									<label className={LABEL_CLASS}>
										Tipo de bien <span className="text-red-500">*</span>
									</label>
									<select
										required
										className={FIELD_CLASS}
										value={form.tipoBien}
										onChange={(e) => update('tipoBien', e.target.value as ReclamacionData['tipoBien'])}
									>
										<option value="Producto">Producto</option>
										<option value="Servicio">Servicio</option>
									</select>
								</div>
								<div>
									<label className={LABEL_CLASS}>Número de pedido (si aplica)</label>
									<input
										type="text"
										className={FIELD_CLASS}
										placeholder="INK-00123"
										value={form.numeroPedido}
										onChange={(e) => update('numeroPedido', e.target.value)}
									/>
								</div>
							</div>

							<div>
								<label className={LABEL_CLASS}>
									Descripción del producto/servicio <span className="text-red-500">*</span>
								</label>
								<input
									required
									type="text"
									className={FIELD_CLASS}
									placeholder="Ej: Café latte grande con leche de almendra"
									value={form.descripcionBien}
									onChange={(e) => update('descripcionBien', e.target.value)}
								/>
							</div>

							<div>
								<label className={LABEL_CLASS}>Monto reclamado (S/)</label>
								<input
									type="number"
									min="0"
									step="0.01"
									className={FIELD_CLASS}
									placeholder="0.00"
									value={form.montoReclamado}
									onChange={(e) => update('montoReclamado', e.target.value)}
								/>
							</div>
						</fieldset>

						{/* 3. Detalle de la reclamación */}
						<fieldset className="space-y-4">
							<legend className="text-sm font-semibold text-foreground pb-2 border-b border-border w-full flex items-center gap-2">
								<span className="w-5 h-5 rounded-full bg-[var(--color-irish)] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
									3
								</span>
								Detalle de la Reclamación
							</legend>

							<div>
								<label className={LABEL_CLASS}>
									Tipo <span className="text-red-500">*</span>
								</label>
								<div className="grid grid-cols-2 gap-3">
									{(['Reclamo', 'Queja'] as const).map((tipo) => (
										<button
											key={tipo}
											type="button"
											onClick={() => update('tipoReclamacion', tipo)}
											className={`py-2.5 text-sm font-medium rounded-xl border transition-all ${
												form.tipoReclamacion === tipo
													? 'border-[var(--color-reno)] bg-[var(--color-reno)]/10 text-[var(--color-reno)]'
													: 'border-border text-muted-foreground hover:bg-muted/50'
											}`}
										>
											{tipo}
										</button>
									))}
								</div>
							</div>

							<div>
								<label className={LABEL_CLASS}>
									Descripción del {form.tipoReclamacion.toLowerCase()} <span className="text-red-500">*</span>
								</label>
								<textarea
									required
									rows={4}
									className={`${FIELD_CLASS} resize-none`}
									placeholder={`Describe detalladamente tu ${form.tipoReclamacion.toLowerCase()}...`}
									value={form.descripcion}
									onChange={(e) => update('descripcion', e.target.value)}
								/>
								<p className="text-[11px] text-muted-foreground mt-1">{form.descripcion.length}/500 caracteres (mínimo 30)</p>
							</div>

							<div>
								<label className={LABEL_CLASS}>
									Pedido o solución que solicitas <span className="text-red-500">*</span>
								</label>
								<textarea
									required
									rows={3}
									className={`${FIELD_CLASS} resize-none`}
									placeholder="Ej: Solicito el reembolso del monto pagado / la reposición del producto..."
									value={form.pedido}
									onChange={(e) => update('pedido', e.target.value)}
								/>
							</div>
						</fieldset>

						{/* Turnstile — antes del botón de envío */}
						<div className="flex justify-center">
							<TurnstileWidget onSuccess={onSuccess} onError={onError} onExpire={onExpire} />
						</div>

						{/* Error */}
						{error && <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">{error}</div>}

						{/* Declaración y envío */}
						<div className="pt-2">
							<p className="text-[11px] text-muted-foreground leading-relaxed mb-4">
								Al enviar este formulario, declaro bajo juramento que los datos consignados son verídicos y que los hechos
								descritos son reales. Inkari S.A.C. responderá mi reclamación en el plazo legal establecido.
							</p>
							<button
								type="submit"
								disabled={loading || form.descripcion.length < 30 || !token}
								className="w-full py-3 rounded-xl bg-[var(--color-irish)] text-white text-sm font-semibold hover:bg-[var(--color-mojo)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
							>
								{loading ? (
									<>
										<Loader2 size={16} className="animate-spin" />
										Enviando reclamación...
									</>
								) : (
									'Registrar reclamación'
								)}
							</button>
						</div>
					</motion.form>
				)}
			</AnimatePresence>
		</LegalLayout>
	);
}
