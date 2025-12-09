import Logo from '@/modules/auth/components/ui/Logo';
import ToastNotification from '@/modules/auth/components/ui/ToastNotification';
import { verifySession } from '@/modules/auth/dal/dal';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { toast } from 'react-toastify';

export default async function AuthLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<>
			<div className="lg:grid lg:grid-cols-2 lg:min-h-screen">
				<div className="h-full bg-primary relative lg:bg-auth lg:bg-cover lg:bg-30 bg-no-repeat bg-center">
					<div className="absolute hidden lg:block top-0 right-0 p-8">
						<Logo />
					</div>
				</div>
				<div className="mb-10 text-left">
					<div className="text-primary">
						<Link href="/" className="flex p-3 items-center">
							<ArrowLeft className="inline-block mr-1" size={16} />
							Volver al Inicio
						</Link>
					</div>
					<div className="p-10 lg:py-28">
						<div className="max-w-3xl mx-auto">{children}</div>
					</div>
				</div>
			</div>

			<ToastNotification />
		</>
	);
}
