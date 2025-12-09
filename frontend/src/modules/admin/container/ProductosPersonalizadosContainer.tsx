// "use client";

// import { useState } from "react";
// import { Plus, Search, Edit, Trash2, Package } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Card } from "@/components/ui/card";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Badge } from "@/components/ui/badge";
// import { CustomProductDialog } from "../components/CustomProductDialog";
// import { DeleteDialog } from "../components/DeleteDialog";
// import { CustomProduct } from "../types/customProduct.types";
// import { useCustomProducts } from "../hooks/CustomProduct/useCustomProducts";
// import { useCustomProductFilters } from "../hooks/CustomProduct/useCustomProductFilters";

// export const ProductosPersonalizadosContainer = () => {
//   const {
//     customProducts,
//     saveCustomProduct,
//     deleteCustomProduct,
//   } = useCustomProducts();

//   const {
//     searchQuery,
//     setSearchQuery,
//     statusFilter,
//     setStatusFilter,
//     filteredCustomProducts,
//   } = useCustomProductFilters(customProducts);

//   const [isDialogOpen, setIsDialogOpen] = useState(false);
//   const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
//   const [selectedCustomProduct, setSelectedCustomProduct] = useState<CustomProduct | null>(null);
//   const [customProductToDelete, setCustomProductToDelete] = useState<CustomProduct | null>(null);

//   const openEditDialog = (customProduct: CustomProduct) => {
//     setSelectedCustomProduct(customProduct);
//     setIsDialogOpen(true);
//   };

//   const openDeleteDialog = (customProduct: CustomProduct) => {
//     setCustomProductToDelete(customProduct);
//     setIsDeleteDialogOpen(true);
//   };

//   const closeDialog = () => {
//     setIsDialogOpen(false);
//     setSelectedCustomProduct(null);
//   };

//   const handleDeleteCustomProduct = () => {
//     if (customProductToDelete) {
//       deleteCustomProduct(customProductToDelete.id);
//       setCustomProductToDelete(null);
//       setIsDeleteDialogOpen(false);
//     }
//   };

//   return (
//     <>
//       {/* Page Title */}
//       <div className="mb-6">
//         <h2 className="text-3xl font-bold text-foreground">Personalizados</h2>
//         <p className="text-sm text-muted-foreground mt-1">
//           Gestiona los productos personalizados por clientes
//         </p>
//       </div>

//       {/* Actions Bar */}
//       <Card className="p-6 mb-6">
//         <div className="flex flex-col md:flex-row gap-4">
//           <div className="flex-1 relative">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             <Input
//               placeholder="Buscar por nombre, cliente o descripción..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="pl-10 bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
//             />
//           </div>

//           <Select value={statusFilter} onValueChange={setStatusFilter}>
//             <SelectTrigger className="w-full bg-[#FBF9F4] md:w-[200px]">
//               <SelectValue placeholder="Todos los estados" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">Todos los estados</SelectItem>
//               <SelectItem value="Activo">Activos</SelectItem>
//               <SelectItem value="Pendiente">Pendientes</SelectItem>
//               <SelectItem value="Inactivo">Inactivos</SelectItem>
//             </SelectContent>
//           </Select>

//           <Button
//             onClick={() => setIsDialogOpen(true)}
//             className="bg-[#5B3C29] hover:bg-[#5B3C29]/90 cursor-pointer"
//           >
//             <Plus className="h-4 w-4 mr-2" />
//             Agregar Producto Personalizado
//           </Button>
//         </div>

//         {/* Stats */}
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
//           <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
//             <p className="text-2xl font-bold text-[#342419]">
//               {customProducts.length}
//             </p>
//             <p className="text-sm text-[#857162]">Total Productos</p>
//           </div>
//           <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
//             <p className="text-2xl font-bold text-[#342419]">
//               {filteredCustomProducts.length}
//             </p>
//             <p className="text-sm text-[#857162]">Mostrados</p>
//           </div>
//           <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
//             <p className="text-2xl font-bold text-green-700">
//               {customProducts.filter(p => p.status === "Activo").length}
//             </p>
//             <p className="text-sm text-[#857162]">Activos</p>
//           </div>
//           <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
//             <p className="text-2xl font-bold text-[#342419]">
//               {new Set(customProducts.map(p => p.customer)).size}
//             </p>
//             <p className="text-sm text-[#857162]">Clientes Únicos</p>
//           </div>
//         </div>
//       </Card>

//       {/* Products Table */}
//       <Card>
//         <div className="overflow-x-auto">
//           <Table>
//             <TableHeader>
//               <TableRow>
//                 <TableHead className="text-[#847062]">Producto</TableHead>
//                 <TableHead className="text-[#847062]">Cliente</TableHead>
//                 <TableHead className="text-[#847062]">Estado</TableHead>
//                 <TableHead className="text-[#847062]">Fecha Creación</TableHead>
//                 <TableHead className="text-[#847062]">Acciones</TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               {filteredCustomProducts.length === 0 ? (
//                 <TableRow>
//                   <TableCell colSpan={5} className="text-center py-8">
//                     <p className="text-muted-foreground">
//                       No se encontraron productos personalizados
//                     </p>
//                   </TableCell>
//                 </TableRow>
//               ) : (
//                 filteredCustomProducts.map((producto) => (
//                   <TableRow key={producto.id}>
//                     <TableCell>
//                       <div className="flex items-center gap-3">
//                         <Package className="h-5 w-5 text-[#5B3C29]" />
//                         <p className="font-medium text-foreground">
//                           {producto.name}
//                         </p>
//                       </div>
//                     </TableCell>
//                     <TableCell>
//                       <p className="text-sm text-foreground">
//                         {producto.customer}
//                       </p>
//                     </TableCell>
//                     <TableCell>
//                       <Badge
//                         variant={producto.status === "Activo" ? "default" : "secondary"}
//                         className={
//                           producto.status === "Activo"
//                             ? "bg-green-100 text-green-800"
//                             : "bg-yellow-100 text-yellow-800"
//                         }
//                       >
//                         {producto.status}
//                       </Badge>
//                     </TableCell>
//                     <TableCell>
//                       <p className="text-sm text-muted-foreground">
//                         {producto.createdAt}
//                       </p>
//                     </TableCell>
//                     <TableCell className="text-right">
//                       <div className="flex gap-2 justify-end">
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => openEditDialog(producto)}
//                         >
//                           <Edit className="h-4 w-4" />
//                         </Button>
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => openDeleteDialog(producto)}
//                         >
//                           <Trash2 className="h-4 w-4" />
//                         </Button>
//                       </div>
//                     </TableCell>
//                   </TableRow>
//                 ))
//               )}
//             </TableBody>
//           </Table>
//         </div>
//       </Card>

//       {/* Dialogs */}
//       <CustomProductDialog
//         open={isDialogOpen}
//         onOpenChange={closeDialog}
//         customProduct={selectedCustomProduct}
//         onSave={saveCustomProduct}
//       />

//       <DeleteDialog
//         open={isDeleteDialogOpen}
//         onOpenChange={setIsDeleteDialogOpen}
//         product={customProductToDelete ? {
//           id: customProductToDelete.id,
//           name: customProductToDelete.name,
//         } : null}
//         itemType="producto personalizado"
//         onConfirm={handleDeleteCustomProduct}
//       />
//     </>
//   );
// };

