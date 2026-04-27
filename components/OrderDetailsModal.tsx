'use client'

import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Order } from '@/lib/types'
import { X, User, Package, MapPin, CreditCard } from 'lucide-react'

interface OrderDetailsModalProps {
  order: Order
  onClose: () => void
}

export default function OrderDetailsModal({ order, onClose }: OrderDetailsModalProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'shipped': return 'bg-purple-100 text-purple-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'paid': return 'bg-green-100 text-green-800'
      case 'failed': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Order Details</CardTitle>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Order Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Order ID</p>
                <p className="font-mono text-sm">{order.id}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Order Date</p>
                <p className="text-sm">{formatDate(order.created_at)}</p>
              </div>
            </div>

            {/* Customer Info */}
            <div className="border-t pt-4">
              <div className="flex items-center mb-3">
                <User className="h-5 w-5 text-gray-600 mr-2" />
                <h3 className="font-semibold">Customer Information</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Name</p>
                  <p>{order.customer?.full_name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Email</p>
                  <p>{order.customer?.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Phone</p>
                  <p>{order.customer?.phone}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">ZIP Code</p>
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 text-blue-600 mr-1" />
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                      {order.customer?.zip_code}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600">Address</p>
                <p>{order.customer?.address}</p>
              </div>
            </div>

            {/* Product Info */}
            <div className="border-t pt-4">
              <div className="flex items-center mb-3">
                <Package className="h-5 w-5 text-gray-600 mr-2" />
                <h3 className="font-semibold">Product Information</h3>
              </div>
              <div className="flex items-center space-x-4">
                <img
                  src={order.product?.image_url || 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=100'}
                  alt={order.product?.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h4 className="font-medium">{order.product?.name}</h4>
                  <p className="text-sm text-gray-600">{order.product?.description}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="text-sm">Quantity: {order.quantity}</span>
                    <span className="text-sm">Unit Price: {formatCurrency(order.product?.price || 0)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment & Status */}
            <div className="border-t pt-4">
              <div className="flex items-center mb-3">
                <CreditCard className="h-5 w-5 text-gray-600 mr-2" />
                <h3 className="font-semibold">Payment & Status</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Amount</p>
                  <p className="text-lg font-bold">{formatCurrency(order.total_amount)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Payment Status</p>
                  <span className={`inline-block px-2 py-1 rounded text-sm ${getStatusColor(order.payment_status)}`}>
                    {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Order Status</p>
                  <span className={`inline-block px-2 py-1 rounded text-sm ${getStatusColor(order.order_status)}`}>
                    {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
                  </span>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600">Payment Method</p>
                <p className="capitalize">{order.payment_method.replace('_', ' ')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}