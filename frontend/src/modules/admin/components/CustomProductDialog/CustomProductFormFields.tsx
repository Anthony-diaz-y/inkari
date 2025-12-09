// "use client";

// import {
//   FormField,
//   FormItem,
//   FormLabel,
//   FormControl,
//   FormMessage,
// } from "@/components/ui/form";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { CustomProductFormValues } from "../../types/customProduct.types";
// import { UseFormReturn } from "react-hook-form";

// interface CustomProductFormFieldsProps {
//   form: UseFormReturn<CustomProductFormValues>;
// }

// export const CustomProductFormFields = ({
//   form,
// }: CustomProductFormFieldsProps) => {
//   return (
//     <>
//       <FormField<CustomProductFormValues>
//         control={form.control}
//         name="name"
//         render={({ field }) => (
//           <FormItem>
//             <FormLabel className="text-[#342419]">
//               Nombre del Producto Personalizado
//             </FormLabel>
//             <FormControl>
//               <Input
//                 placeholder="Ej: Café Personalizado #1"
//                 {...field}
//                 value={String(field.value ?? "")}
//                 className="bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
//               />
//             </FormControl>
//             <FormMessage />
//           </FormItem>
//         )}
//       />

//       <FormField<CustomProductFormValues>
//         control={form.control}
//         name="customer"
//         render={({ field }) => (
//           <FormItem>
//             <FormLabel className="text-[#342419]">Cliente</FormLabel>
//             <FormControl>
//               <Input
//                 placeholder="Nombre del cliente"
//                 {...field}
//                 value={String(field.value ?? "")}
//                 className="bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
//               />
//             </FormControl>
//             <FormMessage />
//           </FormItem>
//         )}
//       />

//       <FormField<CustomProductFormValues>
//         control={form.control}
//         name="description"
//         render={({ field }) => (
//           <FormItem>
//             <FormLabel className="text-[#342419]">Descripción (opcional)</FormLabel>
//             <FormControl>
//               <Textarea
//                 placeholder="Describe el producto personalizado..."
//                 className="resize-none bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
//                 rows={4}
//                 {...field}
//                 value={String(field.value ?? "")}
//               />
//             </FormControl>
//             <FormMessage />
//           </FormItem>
//         )}
//       />

//       <div className="grid grid-cols-2 gap-4">
//         <FormField<CustomProductFormValues>
//           control={form.control}
//           name="status"
//           render={({ field }) => (
//             <FormItem>
//               <FormLabel className="text-[#342419]">Estado</FormLabel>
//               <Select
//                 onValueChange={field.onChange}
//                 value={String(field.value || "")}
//               >
//                 <FormControl>
//                   <SelectTrigger>
//                     <SelectValue placeholder="Selecciona un estado" />
//                   </SelectTrigger>
//                 </FormControl>
//                 <SelectContent>
//                   <SelectItem value="Activo">Activo</SelectItem>
//                   <SelectItem value="Pendiente">Pendiente</SelectItem>
//                   <SelectItem value="Inactivo">Inactivo</SelectItem>
//                 </SelectContent>
//               </Select>
//               <FormMessage />
//             </FormItem>
//           )}
//         />

//         <FormField<CustomProductFormValues>
//           control={form.control}
//           name="price"
//           render={({ field }) => (
//             <FormItem>
//               <FormLabel className="text-[#342419]">Precio ($) (opcional)</FormLabel>
//               <FormControl>
//                 <Input
//                   type="number"
//                   step="0.01"
//                   placeholder="0.00"
//                   className="bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
//                   {...field}
//                   value={typeof field.value === "number" ? field.value : ""}
//                   onChange={(e) =>
//                     field.onChange(
//                       e.target.value ? parseFloat(e.target.value) : undefined
//                     )
//                   }
//                 />
//               </FormControl>
//               <FormMessage />
//             </FormItem>
//           )}
//         />
//       </div>

//       <FormField<CustomProductFormValues>
//         control={form.control}
//         name="notes"
//         render={({ field }) => (
//           <FormItem>
//             <FormLabel className="text-[#342419]">Notas (opcional)</FormLabel>
//             <FormControl>
//               <Textarea
//                 placeholder="Notas adicionales sobre el producto personalizado..."
//                 className="resize-none bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
//                 rows={3}
//                 {...field}
//                 value={String(field.value ?? "")}
//               />
//             </FormControl>
//             <FormMessage />
//           </FormItem>
//         )}
//       />
//     </>
//   );
// };

