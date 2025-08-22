import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { clearCart } from '../../store/slices/cartSlice';
import { addOrder, OrderItem } from '../../store/slices/orderSlice';
import { User, Mail, Phone, MapPin, Truck, CheckCircle, ArrowLeft } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').regex(/^\d+$/, 'Phone number must contain only digits'),
  address: z.string().min(10, 'Please enter a complete address'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zipCode: z.string().min(5, 'ZIP code is required'),
});

type CheckoutData = z.infer<typeof checkoutSchema>;

interface CheckoutFormProps {
  onBack: () => void;
  product?: any; // For direct buy now from ₹1 deals
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ onBack, product }) => {
  const dispatch = useDispatch();
  const { items, total } = useSelector((state: RootState) => state.cart);
  const [currentStep, setCurrentStep] = useState(1); // 1: Details, 2: Confirmation
  const [orderData, setOrderData] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Helper function to get product price (handles both regular and deal products)
  const getProductPrice = (prod: any) => {
    return Number(prod.price) || Number(prod.dealPrice) || 0;
  };

  // Calculate order details
  const orderItems: OrderItem[] = product ? 
    [{
      id: product.id,
      product: {
        id: product.id,
        name: product.name,
        price: getProductPrice(product),
        images: product.images || ['/placeholder.jpg'],
      },
      quantity: 1,
      price: getProductPrice(product),
    }] : items.map(item => ({
      id: item.id,
      product: {
        id: item.product.id,
        name: item.product.name,
        price: getProductPrice(item.product),
        images: item.product.images || ['/placeholder.jpg'],
      },
      quantity: item.quantity || 1,
      price: getProductPrice(item.product),
    }));

  const orderTotal = product ? getProductPrice(product) : total;
  const finalTotal = orderTotal; // No payment processing fees

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<CheckoutData>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onChange',
  });

  const onSubmit = async (data: CheckoutData) => {
    setIsProcessing(true);

    try {
      // Create order directly without payment processing
      const orderId = `ORD-${Date.now()}`;
      
      const newOrder = {
        id: orderId,
        items: orderItems,
        total: finalTotal,
        status: 'confirmed' as const,
        shippingAddress: {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          address: data.address,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          country: 'India',
        },
        paymentMethod: 'none' as const,
        transactionId: `FREE-${orderId}`,
        createdAt: new Date().toISOString(),
        placedAt: new Date().toISOString(),
      };

      // Add order to Redux store
      dispatch(addOrder(newOrder));

      // Clear cart if this was a cart checkout
      if (!product) {
        dispatch(clearCart());
      }

      setOrderData(newOrder);
      setCurrentStep(2);
    } catch (error) {
      console.error('Order creation error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (currentStep === 2 && orderData) {
    return (
      <motion.div 
        className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
          <p className="text-gray-600">Your order has been successfully placed.</p>
          <p className="text-sm text-gray-500 mt-2">Order ID: {orderData.id}</p>
        </div>

        {/* Order Summary */}
        <div className="border rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
          {orderData.items.map((item: OrderItem) => (
            <div key={item.id} className="flex justify-between items-center py-2">
              <div className="flex items-center space-x-3">
                <img 
                  src={item.product.images?.[0] || '/placeholder.jpg'} 
                  alt={item.product.name}
                  className="w-12 h-12 object-cover rounded"
                />
                <div>
                  <p className="font-medium text-gray-900">{item.product.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
              </div>
              <span className="font-medium text-gray-900">₹{item.price}</span>
            </div>
          ))}
          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between items-center font-bold text-lg">
              <span>Total</span>
              <span>₹{orderData.total}</span>
            </div>
          </div>
        </div>

        {/* Delivery Info */}
        <div className="border rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <Truck className="w-5 h-5 mr-2" />
            Delivery Information
          </h3>
          <div className="space-y-2 text-gray-600">
            <p><strong>Name:</strong> {orderData.shippingAddress.fullName}</p>
            <p><strong>Email:</strong> {orderData.shippingAddress.email}</p>
            <p><strong>Phone:</strong> {orderData.shippingAddress.phone}</p>
            <p><strong>Address:</strong> {orderData.shippingAddress.address}, {orderData.shippingAddress.city}, {orderData.shippingAddress.state} - {orderData.shippingAddress.zipCode}</p>
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={onBack}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Header */}
      <div className="flex items-center mb-8">
        <button 
          onClick={onBack}
          className="mr-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
        {orderItems.map((item) => (
          <div key={item.id} className="flex justify-between items-center py-2">
            <div className="flex items-center space-x-3">
              <img 
                src={item.product.images?.[0] || '/placeholder.jpg'} 
                alt={item.product.name}
                className="w-12 h-12 object-cover rounded"
              />
              <div>
                <p className="font-medium text-gray-900">{item.product.name}</p>
                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
              </div>
            </div>
            <span className="font-medium text-gray-900">₹{item.price}</span>
          </div>
        ))}
        <div className="border-t pt-3 mt-3">
          <div className="flex justify-between items-center font-bold text-lg">
            <span>Total</span>
            <span>₹{finalTotal}</span>
          </div>
        </div>
      </div>

      {/* Shipping Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-2" />
              Full Name
            </label>
            <input
              type="text"
              {...register('fullName')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your full name"
            />
            {errors.fullName && (
              <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="w-4 h-4 inline mr-2" />
              Email
            </label>
            <input
              type="email"
              {...register('email')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-2" />
              Phone
            </label>
            <input
              type="tel"
              {...register('phone')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your phone number"
            />
            {errors.phone && (
              <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-2" />
              City
            </label>
            <input
              type="text"
              {...register('city')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your city"
            />
            {errors.city && (
              <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="w-4 h-4 inline mr-2" />
            Address
          </label>
          <textarea
            {...register('address')}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your complete address"
          />
          {errors.address && (
            <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State
            </label>
            <input
              type="text"
              {...register('state')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your state"
            />
            {errors.state && (
              <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ZIP Code
            </label>
            <input
              type="text"
              {...register('zipCode')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your ZIP code"
            />
            {errors.zipCode && (
              <p className="text-red-500 text-sm mt-1">{errors.zipCode.message}</p>
            )}
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={!isValid || isProcessing}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isProcessing ? 'Processing...' : `Place Order - ₹${finalTotal}`}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default CheckoutForm;