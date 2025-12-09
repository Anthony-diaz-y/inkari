// import { useEffect } from "react";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import {
//   CustomProduct,
//   CustomProductFormValues,
// } from "../../types/customProduct.types";
// import { customProductSchema } from "../../schemas/customProduct.schema";

// interface UseCustomProductFormProps {
//   customProduct: CustomProduct | null;
// }

// export const useCustomProductForm = ({
//   customProduct,
// }: UseCustomProductFormProps) => {
//   const form = useForm<CustomProductFormValues>({
//     resolver: zodResolver(customProductSchema as any) as any,
//     defaultValues: {
//       name: "",
//       customer: "",
//       description: "",
//       status: "Pendiente",
//       price: 0,
//       notes: "",
//     },
//   });

//   useEffect(() => {
//     if (customProduct) {
//       form.reset({
//         name: customProduct.name,
//         customer: customProduct.customer,
//         description: customProduct.description || "",
//         status: customProduct.status,
//         price: customProduct.price || 0,
//         notes: customProduct.notes || "",
//       });
//     } else {
//       form.reset({
//         name: "",
//         customer: "",
//         description: "",
//         status: "Pendiente",
//         price: 0,
//         notes: "",
//       });
//     }
//   }, [customProduct, form]);

//   return form;
// };

