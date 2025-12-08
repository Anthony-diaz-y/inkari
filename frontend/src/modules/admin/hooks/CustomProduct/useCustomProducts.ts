// import { useState, useCallback } from "react";
// import { toast } from "sonner";
// import { CustomProduct } from "../../types/customProduct.types";
// import { initialCustomProducts } from "../../adapters/customProduct.adapter";
// import { generateCustomProductId } from "../../utils/customProduct.utils";

// export const useCustomProducts = (initialData: CustomProduct[] = initialCustomProducts) => {
//   const [customProducts, setCustomProducts] = useState<CustomProduct[]>(initialData);

//   const addCustomProduct = useCallback((newCustomProduct: Omit<CustomProduct, "id" | "createdAt">) => {
//     const customProduct: CustomProduct = {
//       ...newCustomProduct,
//       id: generateCustomProductId(),
//       createdAt: new Date().toISOString().split("T")[0],
//     };
//     setCustomProducts((prev) => [customProduct, ...prev]);
//     toast.success("Producto personalizado agregado exitosamente");
//   }, []);

//   const updateCustomProduct = useCallback((updatedCustomProduct: CustomProduct) => {
//     setCustomProducts((prev) =>
//       prev.map((p) => (p.id === updatedCustomProduct.id ? updatedCustomProduct : p))
//     );
//     toast.success("Producto personalizado actualizado exitosamente");
//   }, []);

//   const deleteCustomProduct = useCallback((customProductId: string) => {
//     setCustomProducts((prev) => prev.filter((p) => p.id !== customProductId));
//     toast.success("Producto personalizado eliminado exitosamente");
//   }, []);

//   const saveCustomProduct = useCallback(
//     (customProduct: CustomProduct | Omit<CustomProduct, "id" | "createdAt">) => {
//       if ("id" in customProduct) {
//         updateCustomProduct(customProduct);
//       } else {
//         addCustomProduct(customProduct);
//       }
//     },
//     [addCustomProduct, updateCustomProduct]
//   );

//   return {
//     customProducts,
//     addCustomProduct,
//     updateCustomProduct,
//     deleteCustomProduct,
//     saveCustomProduct,
//     setCustomProducts,
//   };
// };

