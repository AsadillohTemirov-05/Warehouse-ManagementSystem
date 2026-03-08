// ===== AUTH =====
export interface User {
  id: string
  fullName: string
  email: string
  role: 'admin' | 'manager' | 'worker'
  isActive: boolean
  createdAt: string
}

// ===== PRODUCT =====
export type ProductUnit = 'piece' | 'kg' | 'liter' | 'meter' | 'box' | 'pallet'

export interface Product {
  id: string
  sku: string
  name: string
  category: string
  description?: string
  price: number
  unit: ProductUnit
  minStockLevel: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// ===== WAREHOUSE =====
export interface Warehouse {
  id: string
  name: string
  address: string
  manager?: User
  isActive: boolean
  createdAt: string
}

// ===== INVENTORY =====
export interface Inventory {
  id: string
  product: Product
  warehouse: Warehouse
  quantity: number
  location?: string
  updatedAt: string
}

// ===== SUPPLIER =====
export interface Supplier {
  id: string
  name: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  isActive: boolean
  createdAt: string
}

// ===== STOCK MOVEMENT =====
export type MovementType = 'IN' | 'OUT' | 'TRANSFER' | 'ADJUSTMENT'

export interface StockMovement {
  id: string
  type: MovementType
  product: Product
  fromWarehouse?: Warehouse
  toWarehouse?: Warehouse
  supplier?: Supplier
  quantity: number
  unitPrice?: number
  referenceNumber?: string
  notes?: string
  createdBy: User
  createdAt: string
}

// ===== PAGINATION =====
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  timestamp: string
}