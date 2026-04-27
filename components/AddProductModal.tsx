'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { createProduct } from '@/lib/database'
import { X } from 'lucide-react'

const productSchema = z.object({
  name: z.string().min(2, 'Product name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().min(0.01, 'Price must be greater than 0'),
  stock_quantity: z.number().min(1, 'Stock quantity must be at least 1'),
  image_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
})

type ProductForm = z.infer<typeof productSchema>

interface AddProductModalProps {
  onClose: () => void
  onSuccess: () => void
}

export default function AddProductModal({ onClose, onSuccess }: AddProductModalProps) {
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
  })

  const handleAddProduct = async (data: ProductForm) => {
    setLoading(true)
    try {
      await createProduct({
        ...data,
        price: Number(data.price),
        stock_quantity: Number(data.stock_quantity),
        is_available: true,
        image_url: data.image_url || 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=400',
      })
      onSuccess()
    } catch (error) {
      console.error('Failed to add product:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="max-w-md w-full mx-4">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Add New Product</CardTitle>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(handleAddProduct)} className="space-y-4">
              <Input
                label="Product Name"
                {...register('name')}
                error={errors.name?.message}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  {...register('description')}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  rows={3}
                />
                {errors.description && (
                  <p className="text-sm text-red-600 mt-1">{errors.description.message}</p>
                )}
              </div>
              <Input
                label="Price ($)"
                type="number"
                step="0.01"
                {...register('price', { valueAsNumber: true })}
                error={errors.price?.message}
              />
              <Input
                label="Stock Quantity"
                type="number"
                {...register('stock_quantity', { valueAsNumber: true })}
                error={errors.stock_quantity?.message}
              />
              <Input
                label="Image URL (optional)"
                placeholder="https://example.com/image.jpg"
                {...register('image_url')}
                error={errors.image_url?.message}
              />
              <div className="flex space-x-4">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Product'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}