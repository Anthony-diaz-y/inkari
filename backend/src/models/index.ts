// src/models/index.ts
export { default as User } from './auth/User';

// Modelos de productos
export { default as Category } from './product/Category';
export { default as Size } from './product/Size';
export { default as Product } from './product/Product';
export { default as ProductSize } from './product/ProductSize';

// Modelos de personalización
export { default as CustomizationCategory } from './product/CustomizationCategory';
export { default as CustomizationOption } from './product/CustomizationOption';
export { default as ProductCustomization } from './product/ProductCustomization';

// Modelos de administración de ordenes
export { default as Order } from './order/Order';
export { default as OrderItem } from './order/OrderItem';
export { default as OrderItemCustomization } from './order/OrderItemCustomization';
export { default as ActivityLog } from './admin/ActivityLog';
export { default as Coupon } from './order/Coupon';
export { default as AISuggestion } from './admin/AISuggestion';
export { default as SalesReport } from './admin/SalesReport';
export { default as ProductsReport } from './admin/ProductsReport';
