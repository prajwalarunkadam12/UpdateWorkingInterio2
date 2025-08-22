import { motion } from 'framer-motion';
import { CheckCircle, Package, Clock, Home } from 'lucide-react';
// Using motion.button instead of shadcn Button component

interface PaymentSuccessProps {
  paymentData: {
    paymentId?: string;
    orderId: string;
    method: string;
    amount: number;
    message?: string;
  };
  onContinueShopping: () => void;
  onViewOrders: () => void;
}

export default function PaymentSuccess({ 
  paymentData, 
  onContinueShopping, 
  onViewOrders 
}: PaymentSuccessProps) {
  const getMethodDisplay = (method: string) => {
    switch (method) {
      case 'upi':
      case 'phonepe':
      case 'google_pay':
        return 'UPI Payment';
      case 'qr':
      case 'upi_qr':
        return 'UPI QR Payment';
      case 'cod':
        return 'Cash on Delivery';
      default:
        return 'Payment';
    }
  };

  const getStatusMessage = (method: string) => {
    if (method === 'cod') {
      return 'Your order has been confirmed and will be delivered with Cash on Delivery option.';
    }
    return 'Your payment has been processed successfully and your order is confirmed.';
  };

  const getNextSteps = (method: string) => {
    if (method === 'cod') {
      return [
        'Order confirmation sent to your email',
        'Prepare exact change for delivery',
        'Track your order for delivery updates',
        'Inspect product before payment'
      ];
    }
    return [
      'Payment receipt sent to your email',
      'Order confirmation sent to your email', 
      'Your order is being processed',
      'Track your order for delivery updates'
    ];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
      >
        {/* Success Animation */}
        <div className="text-center py-8 bg-gradient-to-b from-green-50 to-white">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          >
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto" />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-2xl font-bold text-green-600 mt-4 mb-2">
              {paymentData.method === 'cod' ? 'Order Confirmed!' : 'Payment Successful!'}
            </h2>
            <p className="text-gray-600 px-4">
              {paymentData.message || getStatusMessage(paymentData.method)}
            </p>
          </motion.div>
        </div>

        <div className="p-6">
          {/* Order Details */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Order Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Order ID:</span>
                <span className="font-medium">#{paymentData.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Method:</span>
                <span className="font-medium">{getMethodDisplay(paymentData.method)}</span>
              </div>
              {paymentData.paymentId && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction ID:</span>
                  <span className="font-medium text-xs">{paymentData.paymentId}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total Amount:</span>
                <span className="text-green-600">₹{paymentData.amount}</span>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">What happens next?</h3>
            <div className="space-y-2">
              {getNextSteps(paymentData.method).map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="flex items-start space-x-3"
                >
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-600 text-xs font-bold">{index + 1}</span>
                  </div>
                  <span className="text-sm text-gray-600">{step}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Estimated Delivery */}
          <div className="bg-blue-50 rounded-xl p-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-blue-800">Estimated Delivery</h4>
                <p className="text-sm text-blue-600">3-5 business days</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onViewOrders}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold transition-colors"
              data-testid="view-orders-button"
            >
              <Package className="w-4 h-4 mr-2 inline" />
              Track Your Order
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onContinueShopping}
              className="w-full py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold transition-colors"
              data-testid="continue-shopping-button"
            >
              <Home className="w-4 h-4 mr-2 inline" />
              Continue Shopping
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}