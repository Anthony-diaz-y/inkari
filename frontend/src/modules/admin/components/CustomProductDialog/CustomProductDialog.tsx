// "use client";

// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Form } from "@/components/ui/form";
// import {
//   CustomProduct,
//   CustomProductFormValues,
// } from "../../types/customProduct.types";
// import { useCustomProductForm } from "../../hooks/CustomProduct/useCustomProductForm";
// import { CustomProductFormFields } from "./CustomProductFormFields";
// import { CustomProductDialogActions } from "./CustomProductDialogActions";

// interface CustomProductDialogProps {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   customProduct: CustomProduct | null;
//   onSave: (
//     customProduct: CustomProduct | Omit<CustomProduct, "id" | "createdAt">
//   ) => void;
// }

// export const CustomProductDialog = ({
//   open,
//   onOpenChange,
//   customProduct,
//   onSave,
// }: CustomProductDialogProps) => {
//   const isEditing = !!customProduct;
//   const form = useCustomProductForm({ customProduct });

//   const onSubmit = (data: CustomProductFormValues) => {
//     if (isEditing && customProduct) {
//       const updatedCustomProduct: CustomProduct = {
//         id: customProduct.id,
//         createdAt: customProduct.createdAt,
//         ...data,
//         description: data.description || undefined,
//         price: data.price || undefined,
//         notes: data.notes || undefined,
//       };
//       onSave(updatedCustomProduct);
//     } else {
//       const newCustomProduct: Omit<CustomProduct, "id" | "createdAt"> = {
//         ...data,
//         description: data.description || undefined,
//         price: data.price || undefined,
//         notes: data.notes || undefined,
//       };
//       onSave(newCustomProduct);
//     }
//     form.reset();
//     onOpenChange(false);
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle className="text-[#342419]">
//             {isEditing
//               ? "Editar Producto Personalizado"
//               : "Agregar Nuevo Producto Personalizado"}
//           </DialogTitle>
//           <DialogDescription className="text-[#847062]">
//             {isEditing
//               ? "Modifica los detalles del producto personalizado"
//               : "Completa la información del nuevo producto personalizado"}
//           </DialogDescription>
//         </DialogHeader>

//         <Form {...form}>
//           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
//             <CustomProductFormFields form={form} />
//             <CustomProductDialogActions
//               isEditing={isEditing}
//               onCancel={() => onOpenChange(false)}
//             />
//           </form>
//         </Form>
//       </DialogContent>
//     </Dialog>
//   );
// };

