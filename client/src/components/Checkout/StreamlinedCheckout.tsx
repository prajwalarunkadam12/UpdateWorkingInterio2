import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, User, Mail, Phone, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { addOrder } from '../../store/slices/orderSlice';
import { clearCart } from '../../store/slices/cartSlice';
import PaymentOptions from '../Payment/PaymentOptions';
import UpiPayment from '../Payment/UpiPayment';
import QrPayment from '../Payment/QrPayment';
import CodConfirmation from '../Payment/CodConfirmation';
import PaymentSuccess from '../Payment/PaymentSuccess';
import DirectRazorpayPayment from '../Payment/DirectRazorpayPayment';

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

interface StreamlinedCheckoutProps {
  product?: any;
  cartItems?: any[];
  authenticatedUser?: any;
  onBack: () => void;
  onComplete: () => void;
}

const StreamlinedCheckout: React.FC<StreamlinedCheckoutProps> = ({ 
  product, 
  cartItems = [], 
  authenticatedUser,
  onBack, 
  onComplete 
}) => {
  const [currentStep, setCurrentStep] = useState(1); // 1: Shipping, 2: Confirmation, 3: Payment
  const [shippingData, setShippingData] = useState<ShippingData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [orderId] = useState(() => {
    // Generate a proper order ID that we can use for both display and database
    return `ORD-${Date.now()}`;
  });
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [showUpiPayment, setShowUpiPayment] = useState(false);
  const [showQrPayment, setShowQrPayment] = useState(false);
  const [showCodConfirmation, setShowCodConfirmation] = useState(false);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [showDirectRazorpay, setShowDirectRazorpay] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [paymentData, setPaymentData] = useState<any>(null);
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset
  } = useForm<ShippingData>({
    resolver: zodResolver(shippingSchema),
    mode: 'onChange',
  });

  // Handle authenticated user - automatically populate shipping data and skip to payment
  useEffect(() => {
    if (authenticatedUser) {
      const userData: ShippingData = {
        fullName: authenticatedUser.fullName || '',
        email: authenticatedUser.email || '',
        phone: authenticatedUser.phone || '',
        address: authenticatedUser.address || '',
        city: authenticatedUser.city || '',
        state: authenticatedUser.state || '',
        zipCode: authenticatedUser.pinCode || '',
      };
      
      setShippingData(userData);
      reset(userData);
      setCurrentStep(2); // Skip to review step
    }
  }, [authenticatedUser, reset]);

  // Calculate order details - ONLY base product price
  const orderItems = product ? 
    [{
      id: product.id,
      product: product,
      quantity: 1,
    }] : cartItems;

  // Fix for both regular products and deal products
  const getProductPrice = (prod: any) => {
    return Number(prod.price) || Number(prod.dealPrice) || 0;
  };
  
  const baseAmount = product ? getProductPrice(product) : 
    cartItems.reduce((sum, item) => sum + (getProductPrice(item.product) * (item.quantity || 0)), 0);

  // Final amount is ONLY the base price - no fees for payment-free checkout
  const finalAmount = baseAmount || 0;

  const handleShippingSubmit = (data: ShippingData) => {
    setShippingData(data);
    setCurrentStep(2);
  };

  const handleProceedToPayment = () => {
    setShowPaymentOptions(true);
  };

  const handleSelectPayment = (method: string) => {
    setShowPaymentOptions(false);
    setSelectedPaymentMethod(method);
    
    switch (method) {
      case 'upi_payment':
      case 'card_payment':
        setShowDirectRazorpay(true);
        break;
      case 'cod':
        setShowCodConfirmation(true);
        break;
      default:
        setShowDirectRazorpay(true);
    }
  };

  const handlePaymentSuccess = (data: any) => {
    setShowUpiPayment(false);
    setShowQrPayment(false);
    setShowCodConfirmation(false);
    setShowDirectRazorpay(false);
    setPaymentData(data);
    setShowPaymentSuccess(true);
    
    // Create the order in the database
    createOrder(data);
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment error:', error);
    setShowUpiPayment(false);
    setShowQrPayment(false);
    setShowCodConfirmation(false);
    setShowDirectRazorpay(false);
    // You could show an error modal here
    alert(`Payment failed: ${error}`);
  };

  const createOrder = async (paymentData: any) => {
    try {
      const newOrder = {
        id: orderId,
        items: orderItems.map(item => ({
          id: item.id,
          product: item.product,
          quantity: item.quantity || 1,
          price: getProductPrice(item.product),
        })),
        total: finalAmount,
        status: 'confirmed' as const,
        shippingAddress: {
          fullName: shippingData!.fullName,
          email: shippingData!.email,
          phone: shippingData!.phone,
          address: shippingData!.address,
          city: shippingData!.city,
          state: shippingData!.state,
          zipCode: shippingData!.zipCode,
          country: 'India',
        },
        paymentMethod: paymentData.method,
        transactionId: paymentData.paymentId || paymentData.orderId,
        createdAt: new Date().toISOString(),
        placedAt: new Date().toISOString(),
      };

      dispatch(addOrder(newOrder));
      
      if (!product && cartItems.length > 0) {
        dispatch(clearCart());
      }
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  const handleContinueShopping = () => {
    setShowPaymentSuccess(false);
    onComplete();
  };

  const handleViewOrders = () => {
    setShowPaymentSuccess(false);
    // Navigate to orders page
    window.dispatchEvent(new CustomEvent('navigate-to-orders'));
  };

  const handleBackFromPayment = () => {
    setShowPaymentOptions(false);
    setShowUpiPayment(false);
    setShowQrPayment(false);
    setShowCodConfirmation(false);
    setShowDirectRazorpay(false);
  };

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
            <p className="text-lg font-bold text-green-600">₹{finalAmount}</p>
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
      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
            currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            1
          </div>
          <div className={`w-16 h-1 ${currentStep >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
          <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
            currentStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            2
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {currentStep === 1 && (
          <motion.div
            key="shipping"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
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
                  <span className="font-medium">₹{getProductPrice(item.product)}</span>
                </div>
              ))}
              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between items-center font-bold">
                  <span>Total</span>
                  <span>₹{finalAmount}</span>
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
                disabled={!isValid}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                Continue to Review <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </form>
          </motion.div>
        )}

        {currentStep === 2 && shippingData && (
          <motion.div
            key="review"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-6">Review Your Order</h2>

            {/* Shipping Details */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-3">Shipping Details</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Name:</strong> {shippingData.fullName}</p>
                <p><strong>Email:</strong> {shippingData.email}</p>
                <p><strong>Phone:</strong> {shippingData.phone}</p>
                <p><strong>Address:</strong> {shippingData.address}, {shippingData.city}, {shippingData.state} - {shippingData.zipCode}</p>
              </div>
            </div>

            {/* Order Summary */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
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
                  <span className="font-medium">₹{getProductPrice(item.product)}</span>
                </div>
              ))}
              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between items-center font-bold text-lg">
                  <span>Total</span>
                  <span>₹{finalAmount}</span>
                </div>
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setCurrentStep(1)}
                className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Back to Shipping
              </button>
              <button
                onClick={handleProceedToPayment}
                disabled={isProcessing}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
              >
                Proceed to Payment
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Components */}
      {showPaymentOptions && (
        <PaymentOptions
          amount={finalAmount}
          onSelectPayment={handleSelectPayment}
          onClose={handleBackFromPayment}
        />
      )}

      {showDirectRazorpay && (
        <DirectRazorpayPayment
          amount={finalAmount}
          orderId={orderId}
          paymentMethod={selectedPaymentMethod}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
          onClose={handleBackFromPayment}
        />
      )}

      {showUpiPayment && (
        <UpiPayment
          amount={finalAmount}
          orderId={orderId}
          onBack={handleBackFromPayment}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />
      )}

      {showQrPayment && (
        <QrPayment
          amount={finalAmount}
          orderId={orderId}
          onBack={handleBackFromPayment}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />
      )}

      {showCodConfirmation && (
        <CodConfirmation
          amount={finalAmount}
          orderId={orderId}
          onBack={handleBackFromPayment}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />
      )}

      {showPaymentSuccess && paymentData && (
        <PaymentSuccess
          paymentData={paymentData}
          onContinueShopping={handleContinueShopping}
          onViewOrders={handleViewOrders}
        />
      )}
    </div>
  );
};

export default StreamlinedCheckout;