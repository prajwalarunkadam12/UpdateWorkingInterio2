import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface DirectRazorpayPaymentProps {
  amount: number;
  orderId: string;
  paymentMethod: string;
  onSuccess: (paymentData: any) => void;
  onError: (error: string) => void;
  onClose: () => void;
}

export default function DirectRazorpayPayment({ 
  amount, 
  orderId, 
  paymentMethod,
  onSuccess, 
  onError,
  onClose
}: DirectRazorpayPaymentProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'loading' | 'processing' | 'success' | 'error'>('loading');

  useEffect(() => {
    initializePayment();
  }, []);

  const initializePayment = async () => {
    try {
      setIsLoading(true);
      setStep('loading');

      // Create Razorpay order
      const orderResponse = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          receipt: `order_${orderId}`,
          notes: { payment_method: paymentMethod, order_id: orderId }
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderData.success) {
        throw new Error(orderData.error || 'Failed to create payment order');
      }

      setStep('processing');

      // Initialize Razorpay with different options based on payment method
      const options = {
        key: orderData.key_id,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Your Store',
        description: `Payment for Order #${orderId}`,
        order_id: orderData.order.id,
        prefill: {
          method: paymentMethod === 'upi_payment' ? 'upi' : paymentMethod === 'card_payment' ? 'card' : undefined
        },
        handler: async (response: any) => {
          try {
            console.log('Payment successful, response received:', response);
            
            setStep('success');
            setTimeout(() => {
              onSuccess({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                method: paymentMethod,
                amount,
                message: 'Payment completed successfully! Your order is being processed.'
              });
            }, 2000);

            // Background verification
            fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_id: orderId,
              }),
            }).then(res => res.json()).then(data => {
              console.log('Background verification result:', data);
            }).catch(err => {
              console.log('Background verification failed:', err);
            });

          } catch (error) {
            setStep('error');
            setError(error instanceof Error ? error.message : 'Payment processing failed');
            setTimeout(() => onError(error instanceof Error ? error.message : 'Payment failed'), 2000);
          }
        },
        modal: {
          ondismiss: () => {
            setIsLoading(false);
            onClose();
          }
        }
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
      setIsLoading(false);

    } catch (error) {
      setIsLoading(false);
      setStep('error');
      const errorMessage = error instanceof Error ? error.message : 'Payment failed';
      setError(errorMessage);
      setTimeout(() => onError(errorMessage), 2000);
    }
  };

  const getMethodDisplay = (method: string) => {
    switch (method) {
      case 'upi_payment': return 'UPI Payment';
      case 'card_payment': return 'Card Payment';
      default: return 'Online Payment';
    }
  };

  const renderContent = () => {
    switch (step) {
      case 'loading':
        return (
          <div className="text-center py-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="inline-block"
            >
              <Loader2 className="w-12 h-12 text-blue-500" />
            </motion.div>
            <h3 className="text-xl font-semibold mt-4 mb-2">Initializing Payment</h3>
            <p className="text-gray-600">Setting up secure payment gateway...</p>
          </div>
        );

      case 'processing':
        return (
          <div className="text-center py-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="inline-block"
            >
              <Loader2 className="w-12 h-12 text-blue-500" />
            </motion.div>
            <h3 className="text-xl font-semibold mt-4 mb-2">Processing Payment</h3>
            <p className="text-gray-600">Please complete the payment in the Razorpay window</p>
          </div>
        );

      case 'success':
        return (
          <div className="text-center py-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
            </motion.div>
            <h3 className="text-xl font-semibold mt-4 mb-2 text-green-600">Payment Successful!</h3>
            <p className="text-gray-600">Your payment has been processed successfully</p>
          </div>
        );

      case 'error':
        return (
          <div className="text-center py-8">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
            <h3 className="text-xl font-semibold mt-4 mb-2 text-red-600">Payment Failed</h3>
            <p className="text-gray-600">{error}</p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="mt-4 px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
            >
              Close
            </motion.button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
          <h2 className="text-xl font-bold mb-2">{getMethodDisplay(paymentMethod)}</h2>
          <div className="text-2xl font-bold">₹{amount}</div>
        </div>

        {/* Content */}
        <div className="p-6">
          {renderContent()}
        </div>
      </motion.div>
    </div>
  );
}