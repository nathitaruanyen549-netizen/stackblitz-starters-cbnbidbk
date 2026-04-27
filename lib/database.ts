import { supabase } from './supabase'
import { Customer, Product, Order } from './types'

// Customer operations
export const createCustomer = async (customerData: Omit<Customer, 'id' | 'created_at'>) => {
  const { data, error } = await supabase
    .from('customers')
    .insert([customerData])
    .select()
    .single()
  
  if (error) throw error
  return data
}

export const getCustomers = async () => {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

// Product operations
export const getProducts = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_available', true)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

export const createProduct = async (productData: Omit<Product, 'id' | 'created_at'>) => {
  const { data, error } = await supabase
    .from('products')
    .insert([productData])
    .select()
    .single()
  
  if (error) throw error
  return data
}

export const updateProduct = async (id: string, updates: Partial<Product>) => {
  const { data, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data
}

// Order operations
export const createOrder = async (orderData: Omit<Order, 'id' | 'created_at'>) => {
  const { data, error } = await supabase
    .from('orders')
    .insert([orderData])
    .select()
    .single()
  
  if (error) throw error
  return data
}

export const getOrders = async () => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      customer:customers(*),
      product:products(*)
    `)
    .order('created_at', { ascending: false })
  
  if (error) throw error
  return data
}

export const updateOrderStatus = async (id: string, status: Order['order_status']) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ order_status: status })
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export const updatePaymentStatus = async (id: string, status: Order['payment_status']) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ payment_status: status })
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data
}