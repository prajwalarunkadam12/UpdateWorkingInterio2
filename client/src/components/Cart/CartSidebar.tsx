import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { X, Plus, Minus, ShoppingBag, Trash2, ArrowRight, User, Mail, Phone, MapPin } from 'lucide-react';
import { RootState } from '../../store';
import { removeFromCart, updateQuantity, clearCart, toggleCart } from '../../store/slices/cartSlice';
import { addOrder } from '../../store/slices/orderSlice';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import PaymentOptions from '../Payment/PaymentOptions';
import UpiPayment from '../Payment/UpiPayment';
import QrPayment from '../Payment/QrPayment';
import CodConfirmation from '../Payment/CodConfirmation';
import PaymentSuccess from '../Payment/PaymentSuccess';
import DirectRazorpayPayment from '../Payment/DirectRazorpayPayment';

// Customer details schema
const customerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email address is required'),
  phone: z.string().min(10, 'Valid phone number is required').regex(/^\d+$/, 'Phone number must contain only digits'),
  address: z.string().min(10, 'Complete address is required'),
});

type CustomerData = z.infer<typeof customerSchema>;

const CartSidebar: React.FC = () => {
  const dispatch = useDispatch();
  const { items, total, isOpen } = useSelector((state: RootState) => state.cart);
  
  // Payment flow state
  const [showCustomerDetails, setShowCustomerDetails] = useState(false);
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [showUpiPayment, setShowUpiPayment] = useState(false);
  const [showQrPayment, setShowQrPayment] = useState(false);
  const [showCodConfirmation, setShowCodConfirmation] = useState(false);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [showDirectRazorpay, setShowDirectRazorpay] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [customerData, setCustomerData] = useState<CustomerData | null>(null);
  const [paymentData, setPaymentData] = useState<any>(null);
  const [orderId] = useState(() => `ORD-${Date.now()}`);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset
  } = useForm<CustomerData>({
    resolver: zodResolver(customerSchema),
    mode: 'onChange',
  });

  const handleUpdateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      dispatch(removeFromCart(id));
    } else {
      dispatch(updateQuantity({ id, quantity }));
    }
  };

  const handleRemoveItem = (id: string) => {
    dispatch(removeFromCart(id));
  };

  const handleClearCart = () => {
    dispatch(clearCart());
  };

  const handleCheckout = () => {
    setShowCustomerDetails(true);
  };

  const handleCustomerSubmit = (data: CustomerData) => {
    setCustomerData(data);
    setShowCustomerDetails(false);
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
    
    // Create the order
    createOrder(data);
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment error:', error);
    setShowUpiPayment(false);
    setShowQrPayment(false);
    setShowCodConfirmation(false);
    setShowDirectRazorpay(false);
    alert(`Payment failed: ${error}`);
  };

  const createOrder = async (paymentData: any) => {
    try {
      const newOrder = {
        id: orderId,
        items: items.map(item => ({
          id: item.id,
          product: {
            ...item.product,
            price: Number(item.product.price),
          },
          quantity: item.quantity,
          price: Number(item.product.price),
        })),
        total: grandTotal,
        status: 'confirmed' as const,
        shippingAddress: {
          fullName: customerData!.fullName,
          email: customerData!.email,
          phone: customerData!.phone,
          address: customerData!.address,
          city: 'Not specified',
          state: 'Not specified',
          zipCode: 'Not specified',
          country: 'India',
        },
        paymentMethod: paymentData.method,
        transactionId: paymentData.paymentId || paymentData.orderId,
        createdAt: new Date().toISOString(),
        placedAt: new Date().toISOString(),
        paymentStatus: 'paid'
      };

      dispatch(addOrder(newOrder));
      dispatch(clearCart());
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  const handleContinueShopping = () => {
    setShowPaymentSuccess(false);
    resetPaymentFlow();
    dispatch(toggleCart());
  };

  const handleViewOrders = () => {
    setShowPaymentSuccess(false);
    resetPaymentFlow();
    dispatch(toggleCart());
    window.dispatchEvent(new CustomEvent('navigate-to-orders'));
  };

  const resetPaymentFlow = () => {
    setShowCustomerDetails(false);
    setShowPaymentOptions(false);
    setShowUpiPayment(false);
    setShowQrPayment(false);
    setShowCodConfirmation(false);
    setShowPaymentSuccess(false);
    setShowDirectRazorpay(false);
    setCustomerData(null);
    setPaymentData(null);
    reset();
  };

  const handleBackFromPayment = () => {
    setShowPaymentOptions(false);
    setShowUpiPayment(false);
    setShowQrPayment(false);
    setShowCodConfirmation(false);
    setShowDirectRazorpay(false);
  };

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const grandTotal = total;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => dispatch(toggleCart())}
          />
          
          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-3">
                <ShoppingBag className="w-6 h-6 text-gray-700" />
                <h2 className="text-xl font-bold text-gray-900">Shopping Cart</h2>
                <span className="bg-yellow-600 text-white text-sm px-2 py-1 rounded-full font-medium">
                  {cartItemCount}
                </span>
              </div>
              <button
                onClick={() => dispatch(toggleCart())}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag className="w-20 h-20 text-gray-300 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h3>
                  <p className="text-gray-600 mb-6">Add some amazing products to get started</p>
                  <button
                    onClick={() => dispatch(toggleCart())}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl"
                    >
                      <img
                        src={item.product.images?.[0] || '/placeholder.jpg'}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1">{item.product.name}</h4>
                        <p className="text-yellow-600 font-bold">₹{Number(item.product.price).toLocaleString('en-IN')}</p>
                        
                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2 mt-2">
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                          >
                            <Minus className="w-4 h-4 text-gray-600" />
                          </button>
                          <span className="w-8 text-center font-semibold text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                          >
                            <Plus className="w-4 h-4 text-gray-600" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-bold text-gray-900">
                          ₹{(Number(item.product.price) * item.quantity).toLocaleString('en-IN')}
                        </p>
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="mt-2 p-1 text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  
                  {/* Clear Cart Button */}
                  {items.length > 0 && (
                    <button
                      onClick={handleClearCart}
                      className="w-full py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                    >
                      Clear All Items
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Cart Summary & Checkout */}
            {items.length > 0 && (
              <div className="border-t border-gray-200 p-6 bg-gray-50">
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({cartItemCount} items)</span>
                    <span className="font-medium text-gray-900">₹{total.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="text-lg font-bold text-gray-900">Total</span>
                      <span className="text-xl font-bold text-yellow-600">₹{grandTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCheckout}
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center space-x-2 shadow-lg"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}

      {/* Customer Details Modal */}
      {showCustomerDetails && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setShowCustomerDetails(false)}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl max-w-lg w-full p-8 border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">Customer Details</h2>
                  <p className="text-sm text-gray-600">Please fill in your information to complete the order</p>
                </div>
                <button
                  onClick={() => setShowCustomerDetails(false)}
                  className="p-2 hover:bg-red-50 hover:text-red-600 rounded-full transition-all duration-200"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* Order Summary */}
              <div className="mb-8 p-6 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-100">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                  Order Summary
                </h3>
                <div className="space-y-2">
                  {items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2">
                      <span className="text-sm text-gray-700 font-medium">{item.product.name} × {item.quantity}</span>
                      <span className="font-semibold text-gray-900">₹{(Number(item.product.price) * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-red-200 pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total:</span>
                    <span className="text-xl font-bold text-red-600">₹{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit(handleCustomerSubmit)} className="space-y-6">
                {/* Personal Information Section */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">Personal Information</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-400" />
                        <input
                          {...register('fullName')}
                          type="text"
                          placeholder="Enter your full name"
                          className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 bg-white hover:border-gray-300"
                        />
                      </div>
                      {errors.fullName && (
                        <p className="text-red-500 text-xs mt-2 flex items-center">
                          <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-400" />
                        <input
                          {...register('phone')}
                          type="tel"
                          placeholder="10-digit number"
                          className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 bg-white hover:border-gray-300"
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-red-500 text-xs mt-2 flex items-center">
                          <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                          {errors.phone.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-400" />
                        <input
                          {...register('email')}
                          type="email"
                          placeholder="your@email.com"
                          className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 bg-white hover:border-gray-300"
                        />
                      </div>
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-2 flex items-center">
                          <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delivery Information Section */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">Delivery Information</h4>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Complete Delivery Address *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-4 w-5 h-5 text-red-400" />
                      <textarea
                        {...register('address')}
                        placeholder="Enter your complete delivery address including area, city, state, and pincode"
                        rows={4}
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 bg-white hover:border-gray-300 resize-none"
                      />
                    </div>
                    {errors.address && (
                      <p className="text-red-500 text-xs mt-2 flex items-center">
                        <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                        {errors.address.message}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isValid}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-[1.02] disabled:transform-none shadow-lg hover:shadow-xl"
                >
                  <span className="flex items-center justify-center">
                    Proceed to Payment
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5-5 5M6 12h12" />
                    </svg>
                  </span>
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}

      {/* Payment Components */}
      {showPaymentOptions && (
        <PaymentOptions
          amount={grandTotal}
          onSelectPayment={handleSelectPayment}
          onClose={handleBackFromPayment}
        />
      )}

      {showDirectRazorpay && (
        <DirectRazorpayPayment
          amount={grandTotal}
          orderId={orderId}
          paymentMethod={selectedPaymentMethod}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
          onClose={handleBackFromPayment}
        />
      )}

      {showUpiPayment && (
        <UpiPayment
          amount={grandTotal}
          orderId={orderId}
          onBack={handleBackFromPayment}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />
      )}

      {showQrPayment && (
        <QrPayment
          amount={grandTotal}
          orderId={orderId}
          onBack={handleBackFromPayment}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />
      )}

      {showCodConfirmation && (
        <CodConfirmation
          amount={grandTotal}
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
    </AnimatePresence>
  );
};

export default CartSidebar;