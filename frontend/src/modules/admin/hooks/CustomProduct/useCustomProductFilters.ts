// import { useState, useMemo } from "react";
// import { CustomProduct } from "../../types/customProduct.types";
// import { filterCustomProducts } from "../../utils/customProduct.utils";

// export const useCustomProductFilters = (customProducts: CustomProduct[]) => {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState<string>("all");

//   const filteredCustomProducts = useMemo(() => {
//     return filterCustomProducts(customProducts, searchQuery, statusFilter);
//   }, [customProducts, searchQuery, statusFilter]);

//   return {
//     searchQuery,
//     setSearchQuery,
//     statusFilter,
//     setStatusFilter,
//     filteredCustomProducts,
//   };
// };

