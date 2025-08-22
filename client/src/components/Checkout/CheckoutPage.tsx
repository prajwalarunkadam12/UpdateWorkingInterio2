import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { clearCart } from '../../store/slices/cartSlice';
import { addOrder } from '../../store/slices/orderSlice';
import { ArrowLeft, CheckCircle, User, Mail, Phone, MapPin, CreditCard } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Product } from '@shared/schema';
import PaymentOptions from '../Payment/PaymentOptions';
import UpiPayment from '../Payment/UpiPayment';
import QrPayment from '../Payment/QrPayment';
import CodConfirmation from '../Payment/CodConfirmation';
import PaymentSuccess from '../Payment/PaymentSuccess';

const shippingSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email address is required'),
  phone: z.string().min(10, 'Valid phone number is required').regex(/^\d+$/, 'Phone number must contain only digits'),
  address: z.string().min(10, 'Complete address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zipCode: z.string().min(5, 'ZIP code is required'),
});

type ShippingData = z.infer<typeof shippingSchema>;

interface CheckoutPageProps {
  product?: Product;
  onBack: () => void;
  onComplete: () => void;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ product, onBack, onComplete }) => {
  const dispatch = useDispatch();
  const { items, total } = useSelector((state: RootState) => state.cart);
  const [currentStep, setCurrentStep] = useState(1); // 1: Shipping, 2: Payment, 3: Confirmation
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [orderId] = useState(`ORD-${Date.now()}`);
  const [shippingData, setShippingData] = useState<ShippingData | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ShippingData>({
    resolver: zodResolver(shippingSchema),
    mode: 'onChange',
  });

  // Calculate order details
  const orderItems = product ? 
    [{
      id: product.id,
      product: {
        id: product.id,
        name: product.name,
        price: Number(product.price),
        images: product.images || ['/placeholder.jpg'],
      },
      quantity: 1,
      price: Number(product.price),
    }] : items.map(item => ({
      id: item.id,
      product: {
        id: item.product.id,
        name: item.product.name,
        price: Number(item.product.price),
        images: item.product.images || ['/placeholder.jpg'],
      },
      quantity: item.quantity || 1,
      price: Number(item.product.price),
    }));

  const orderTotal = product ? Number(product.price) : total;

  const handleShippingSubmit = async (data: ShippingData) => {
    setIsProcessing(true);
    
    try {
      // Store shipping data and move to payment step
      setShippingData(data);
      setCurrentStep(2); // Move to payment selection step
      
    } catch (error) {
      console.error('Shipping data error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentMethodSelect = (method: string) => {
    setSelectedPaymentMethod(method);
    setShowPaymentModal(true);
    setPaymentStep(method);
  };

  const handlePaymentSuccess = async (paymentData: any) => {
    setIsProcessing(true);
    
    try {
      // Create confirmed order with payment details
      const orderData = {
        id: orderId,
        items: orderItems,
        total: orderTotal,
        status: 'confirmed' as const,
        shippingAddress: {
          fullName: shippingData!.fullName,
          email: shippingData!.email,
          phone: shippingData!.phone,
          address: shippingData!.address,
          city: shippingData!.city,
          state: shippingData!.state,
          zipCode: shippingData!.zipCode,
          country: 'India'
        },
        paymentMethod: paymentData.method || selectedPaymentMethod,
        transactionId: paymentData.paymentId || paymentData.transactionId || `${selectedPaymentMethod.toUpperCase()}-${orderId}`,
        createdAt: new Date().toISOString(),
        paymentStatus: 'paid'
      };

      // Dispatch order to Redux store
      dispatch(addOrder(orderData));
      
      // Clear cart if this was a cart checkout (not single product)
      if (!product && items.length > 0) {
        dispatch(clearCart());
      }
      
      setOrderConfirmed(true);
      setShowPaymentModal(false);
      setCurrentStep(3);
      
      // Auto-redirect after 5 seconds
      setTimeout(() => {
        onComplete();
      }, 5000);
      
    } catch (error) {
      console.error('Order creation error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment error:', error);
    setShowPaymentModal(false);
    setPaymentStep('');
    // Could show error toast here
  };

  const handleBackToShipping = () => {
    setCurrentStep(1);
    setShippingData(null);
  };

  const handleBackToPayment = () => {
    setCurrentStep(2);
    setShowPaymentModal(false);
    setPaymentStep('');
  };

  // Payment Step (Step 2)
  if (currentStep === 2 && shippingData) {
    return (
      <>
        <div className="max-w-2xl mx-auto p-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center mb-6">
              <button 
                onClick={handleBackToShipping}
                className="mr-4 p-2 hover:bg-gray-100 rounded-full"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <h2 className="text-xl font-bold text-gray-900">Choose Payment Method</h2>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center mb-6">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  ✓
                </div>
                <span className="ml-2 text-sm font-medium text-green-600">Shipping</span>
              </div>
              <div className="flex-1 h-px bg-green-200 mx-4"></div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <span className="ml-2 text-sm font-medium text-blue-600">Payment</span>
              </div>
              <div className="flex-1 h-px bg-gray-200 mx-4"></div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <span className="ml-2 text-sm font-medium text-gray-500">Confirmation</span>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Order Summary</h3>
              <div className="flex justify-between items-center font-bold">
                <span>Total Amount</span>
                <span className="text-xl text-green-600">₹{orderTotal}</span>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-3">
              <button
                onClick={() => handlePaymentMethodSelect('upi')}
                className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Phone className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">UPI Payment</p>
                    <p className="text-sm text-gray-500">Pay with UPI ID</p>
                  </div>
                </div>
                <span className="text-green-600 font-medium">Instant</span>
              </button>

              <button
                onClick={() => handlePaymentMethodSelect('upi_qr')}
                className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">UPI QR Code</p>
                    <p className="text-sm text-gray-500">Scan with any UPI app</p>
                  </div>
                </div>
                <span className="text-blue-600 font-medium">Quick</span>
              </button>

              <button
                onClick={() => handlePaymentMethodSelect('cod')}
                className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">Cash on Delivery</p>
                    <p className="text-sm text-gray-500">Pay when order arrives</p>
                  </div>
                </div>
                <span className="text-orange-600 font-medium">Convenient</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Payment Modals */}
        {showPaymentModal && paymentStep === 'upi' && (
          <UpiPayment
            amount={orderTotal}
            orderId={orderId}
            onBack={handleBackToPayment}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
        )}

        {showPaymentModal && paymentStep === 'upi_qr' && (
          <QrPayment
            amount={orderTotal}
            orderId={orderId}
            onBack={handleBackToPayment}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
        )}

        {showPaymentModal && paymentStep === 'cod' && (
          <CodConfirmation
            amount={orderTotal}
            orderId={orderId}
            onBack={handleBackToPayment}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
        )}
      </>
    );
  }

  if (orderConfirmed) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto p-8 bg-white rounded-2xl shadow-lg text-center"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
        <p className="text-gray-600 mb-4">
          Your order has been successfully placed.
        </p>
        <p className="text-sm text-gray-500 mb-6">Order ID: {orderId}</p>
        <div className="space-y-3">
          <div className="text-left bg-gray-50 p-3 rounded-lg">
            <p className="text-sm font-medium text-gray-900">Order Total</p>
            <p className="text-lg font-bold text-green-600">₹{orderTotal}</p>
          </div>
          <button
            onClick={onComplete}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-white rounded-xl shadow-lg p-6"
      >
        <div className="flex items-center mb-6">
          <button 
            onClick={onBack}
            className="mr-4 p-2 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h2 className="text-xl font-bold text-gray-900">Shipping Information</h2>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center mb-6">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
              1
            </div>
            <span className="ml-2 text-sm font-medium text-blue-600">Shipping</span>
          </div>
          <div className="flex-1 h-px bg-gray-200 mx-4"></div>
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
              2
            </div>
            <span className="ml-2 text-sm font-medium text-gray-500">Payment</span>
          </div>
          <div className="flex-1 h-px bg-gray-200 mx-4"></div>
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
              3
            </div>
            <span className="ml-2 text-sm font-medium text-gray-500">Confirmation</span>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Order Summary</h3>
          {orderItems.map((item, index) => (
            <div key={index} className="flex justify-between items-center py-2">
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
              <span className="font-medium">₹{item.price}</span>
            </div>
          ))}
          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between items-center font-bold">
              <span>Total</span>
              <span>₹{orderTotal}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(handleShippingSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <User className="w-4 h-4 inline mr-1" />
                Full Name
              </label>
              <input
                {...register('fullName')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your full name"
              />
              {errors.fullName && (
                <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Mail className="w-4 h-4 inline mr-1" />
                Email
              </label>
              <input
                type="email"
                {...register('email')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your email"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Phone className="w-4 h-4 inline mr-1" />
                Phone
              </label>
              <input
                type="tel"
                {...register('phone')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter phone number"
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPin className="w-4 h-4 inline mr-1" />
                City
              </label>
              <input
                {...register('city')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter city"
              />
              {errors.city && (
                <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <textarea
              {...register('address')}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter complete address"
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State
              </label>
              <input
                {...register('state')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter state"
              />
              {errors.state && (
                <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ZIP Code
              </label>
              <input
                {...register('zipCode')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter ZIP code"
              />
              {errors.zipCode && (
                <p className="text-red-500 text-xs mt-1">{errors.zipCode.message}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={!isValid || isProcessing}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isProcessing ? 'Processing...' : `Place Order - ₹${orderTotal}`}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default CheckoutPage;