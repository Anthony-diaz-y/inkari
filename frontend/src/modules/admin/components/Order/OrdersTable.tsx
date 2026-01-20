import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Calendar, Phone, User } from 'lucide-react';
import { format } from 'date-fns';
import { Order, OrderItem } from '../../types/order.types';
import { cn } from '@/shared/lib/utils';

interface Props {
	orders: Order[];
	onOpenDetail: (order: Order) => void;
}

const rowVariants = {
	hidden: { opacity: 0, x: -10 },
	visible: { opacity: 1, x: 0 },
};

export const OrdersTable = ({ orders, onOpenDetail }: Props) => {
	const getStatusBadge = (status: string) => {
		const styles: Record<string, string> = {
			pendiente: 'bg-amber-100 text-amber-700 border-amber-200',
			pagado: 'bg-green-500 text-white',
			entregado: 'bg-green-100 text-green-700 border-green-200',
			reembolsado: 'bg-gray-100 text-black border-red-200',
			error_stock: 'bg-red-100 text-red-700 border-red-200',
		};
		return <Badge className={cn('capitalize font-bold shadow-sm', styles[status] || 'bg-gray-100')}>{status}</Badge>;
	};

	return (
		<Table>
			<TableHeader className="bg-[#F2EDE3]">
				<TableRow>
					<TableHead className="text-[#5E3E2B] font-bold">Orden</TableHead>
					<TableHead className="text-[#5E3E2B] font-bold">Cliente</TableHead>
					<TableHead className="text-[#5E3E2B] font-bold">Productos</TableHead>
					<TableHead className="text-[#5E3E2B] font-bold">Total</TableHead>
					<TableHead className="text-[#5E3E2B] font-bold">Estado</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{orders.map((order, index) => (
					<motion.tr
						key={order.id}
						variants={rowVariants}
						initial="hidden"
						animate="visible"
						exit="hidden"
						layout
						transition={{ delay: index * 0.03 }} // Efecto cascada
						className="hover:bg-[#FBF9F4]/50 transition-colors cursor-pointer border-b"
						onClick={() => onOpenDetail(order)}
					>
						<TableCell>
							<div className="flex flex-col">
								<span className="font-bold text-[#5E3E2B]">{order.orderNumber}</span>
								<span className="text-xs text-muted-foreground flex items-center gap-1">
									<Calendar className="h-3 w-3" />
									{format(new Date(order.createdAt), 'dd/MM HH:mm')}
								</span>
							</div>
						</TableCell>
						<TableCell>
							<div className="flex flex-col">
								<span className="font-medium flex items-center gap-1 uppercase text-sm tracking-tight text-[#342419]">
									<User className="h-3 w-3 text-[#b76b39]" /> {order.user?.name}
								</span>
								<span className="text-xs text-muted-foreground flex items-center gap-1 uppercase tracking-tight">
									<Phone className="h-3 w-3 text-[#b76b39]" /> {order.user?.phone}
								</span>
							</div>
						</TableCell>
						<TableCell>
							<div className="flex -space-x-2">
								{order.items.map((item, idx) => (
									<motion.div
										key={idx}
										whileHover={{ scale: 1.2, zIndex: 10 }}
										className="h-8 w-8 rounded-full border-2 border-white bg-[#F2EDE3] overflow-hidden shadow-sm"
										title={item.productName}
									>
										<img src={item.product?.image} alt="" className="object-cover h-full w-full" />
									</motion.div>
								))}
							</div>
						</TableCell>
						<TableCell className="font-bold text-[#5E3E2B]">S/ {Number(order.total).toFixed(2)}</TableCell>
						<TableCell>{getStatusBadge(order.status)}</TableCell>
					</motion.tr>
				))}
			</TableBody>
		</Table>
	);
};
