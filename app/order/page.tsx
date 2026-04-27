'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast, { Toaster } from 'react-hot-toast'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { getProducts, createCustomer, createOrder } from '@/lib/database'
import { formatCurrency } from '@/lib/utils'
import { Product } from '@/lib/types'
import { ShoppingCart, CreditCard, MapPin } from 'lucide-react'
import Link from 'next/link'

const customerSchema = z.object({
  email: z.string().email('Invalid email address'),
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 characters'),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  zip_code: z.string().min(5, 'ZIP code must be at least 5 characters'),
})

type CustomerForm = z.infer<typeof customerSchema>

export default function OrderPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [step, setStep] = useState<'products' | 'customer' | 'payment' | 'confirmation'>('products')
  const [loading, setLoading] = useState(false)
  const [orderId, setOrderId] = useState<string>('')

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
  })

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const data = await getProducts()
      setProducts(data || [])
    } catch (error) {
      toast.error('Failed to load products')
    }
  }

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product)
    setStep('customer')
  }

  const handleCustomerSubmit = async (data: CustomerForm) => {
    if (!selectedProduct) return

    setLoading(true)
    try {
      // Create customer
      const customer = await createCustomer(data)
      
      // Create order
      const order = await createOrder({
        customer_id: customer.id,
        product_id: selectedProduct.id,
        quantity,
        total_amount: selectedProduct.price * quantity,
        payment_status: 'pending',
        payment_method: 'credit_card',
        order_status: 'pending',
      })

      setOrderId(order.id)
      setStep('payment')
    } catch (error) {
      toast.error('Failed to create order')
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    setLoading(true)
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // In a real app, you would integrate with Stripe or another payment processor
      toast.success('Payment successful!')
      setStep('confirmation')
    } catch (error) {
      toast.error('Payment failed')
    } finally {
      setLoading(false)
    }
  }

  const totalAmount = selectedProduct ? selectedProduct.price * quantity : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="flex items-center">
              <ShoppingCart className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-2xl font-bold text-gray-900">Preoderia</span>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${step === 'products' ? 'bg-blue-600' : 'bg-gray-300'}`} />
                <div className={`w-3 h-3 rounded-full ${step === 'customer' ? 'bg-blue-600' : 'bg-gray-300'}`} />
                <div className={`w-3 h-3 rounded-full ${step === 'payment' ? 'bg-blue-600' : 'bg-gray-300'}`} />
                <div className={`w-3 h-3 rounded-full ${step === 'confirmation' ? 'bg-blue-600' : 'bg-gray-300'}`} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {step === 'products' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Choose Your Product</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <Card key={product.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <img
                      src={product.image_url || 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=400'}
                      alt={product.name}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <CardTitle>{product.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">{product.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-blue-600">
                        {formatCurrency(product.price)}
                      </span>
                      <Button onClick={() => handleProductSelect(product)}>
                        Select
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {step === 'customer' && selectedProduct && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Customer Information</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Your Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit(handleCustomerSubmit)} className="space-y-4">
                    <Input
                      label="Email"
                      type="email"
                      {...register('email')}
                      error={errors.email?.message}
                    />
                    <Input
                      label="Full Name"
                      {...register('full_name')}
                      error={errors.full_name?.message}
                    />
                    <Input
                      label="Phone Number"
                      {...register('phone')}
                      error={errors.phone?.message}
                    />
                    <Input
                      label="Address"
                      {...register('address')}
                      error={errors.address?.message}
                    />
                    <Input
                      label="ZIP Code"
                      {...register('zip_code')}
                      error={errors.zip_code?.message}
                    />
                    <div className="flex space-x-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setStep('products')}
                      >
                        Back
                      </Button>
                      <Button type="submit" disabled={loading}>
                        {loading ? 'Processing...' : 'Continue to Payment'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                      <img
                        src={selectedProduct.image_url || 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=100'}
                        alt={selectedProduct.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div>
                        <h3 className="font-semibold">{selectedProduct.name}</h3>
                        <p className="text-gray-600">{formatCurrency(selectedProduct.price)}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <label className="text-sm font-medium">Quantity:</label>
                      <select
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className="border border-gray-300 rounded-lg px-3 py-1"
                      >
                        {[1, 2, 3, 4, 5].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between text-lg font-semibold">
                        <span>Total:</span>
                        <span>{formatCurrency(totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {step === 'payment' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Payment</h1>
            <div className="max-w-md mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Payment Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Order Total:</p>
                      <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
                    </div>
                    <div className="space-y-4">
                      <Input label="Card Number" placeholder="1234 5678 9012 3456" />
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="Expiry Date" placeholder="MM/YY" />
                        <Input label="CVV" placeholder="123" />
                      </div>
                      <Input label="Cardholder Name" placeholder="John Doe" />
                    </div>
                    <div className="flex space-x-4">
                      <Button
                        variant="outline"
                        onClick={() => setStep('customer')}
                      >
                        Back
                      </Button>
                      <Button onClick={handlePayment} disabled={loading}>
                        {loading ? 'Processing Payment...' : `Pay ${formatCurrency(totalAmount)}`}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {step === 'confirmation' && (
          <div className="text-center">
            <div className="max-w-md mx-auto">
              <Card>
                <CardContent className="pt-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPin className="h-8 w-8 text-green-600" />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-4">Order Confirmed!</h1>
                  <p className="text-gray-600 mb-6">
                    Thank you for your order! Your payment has been processed successfully.
                  </p>
                  <div className="bg-blue-50 p-4 rounded-lg mb-6">
                    <p className="text-sm text-blue-800 font-medium">
                      📍 Delivery ZIP Code: {getValues('zip_code')}
                    </p>
                    <p className="text-sm text-blue-600 mt-1">
                      We'll notify you when your order ships to this area!
                    </p>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>Order ID: {orderId}</p>
                    <p>You'll receive a confirmation email shortly.</p>
                  </div>
                  <div className="mt-6">
                    <Link href="/">
                      <Button>Return to Home</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}