import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Props {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description: string;
	onConfirm: () => void;
	loading?: boolean;
}

export const DeleteDialog = ({ open, onOpenChange, title, description, onConfirm, loading }: Props) => {
	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogContent className="bg-card">
				<AlertDialogHeader>
					<AlertDialogTitle className="text-xl font-bold text-foreground">{title}</AlertDialogTitle>
					<AlertDialogDescription className="text-muted-foreground">{description}</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel className="cursor-pointer" disabled={loading}>
						Cancelar
					</AlertDialogCancel>
					<AlertDialogAction
						onClick={(e) => {
							e.preventDefault();
							onConfirm();
						}}
						disabled={loading}
						className="bg-destructive text-white cursor-pointer hover:bg-red-900"
					>
						{loading ? 'Eliminando...' : 'Eliminar'}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};
