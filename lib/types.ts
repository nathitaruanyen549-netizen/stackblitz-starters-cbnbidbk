export interface Customer {
  id: string
  email: string
  full_name: string
  phone: string
  address: string
  zip_code: string
  created_at: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image_url: string
  stock_quantity: number
  is_available: boolean
  created_at: string
}

export interface Order {
  id: string
  customer_id: string
  product_id: string
  quantity: number
  total_amount: number
  payment_status: 'pending' | 'paid' | 'failed'
  payment_method: string
  order_status: 'pending' | 'confirmed' | 'shipped' | 'delivered'
  created_at: string
  customer?: Customer
  product?: Product
}

export interface AdminUser {
  id: string
  email: string
  role: 'admin'
  created_at: string
}