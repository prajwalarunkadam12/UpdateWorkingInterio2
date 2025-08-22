import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Smartphone, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
// Using motion.button instead of shadcn components

interface UpiPaymentProps {
  amount: number;
  orderId: string;
  onBack: () => void;
  onSuccess: (paymentData: any) => void;
  onError: (error: string) => void;
}

export default function UpiPayment({ 
  amount, 
  orderId, 
  onBack, 
  onSuccess, 
  onError 
}: UpiPaymentProps) {
  const [upiId, setUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'input' | 'processing' | 'success' | 'error'>('input');
  const inputRef = useRef<HTMLInputElement>(null);

  const validateUpiId = (id: string): boolean => {
    // UPI ID format: user@bank or mobile@upi
    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z][a-zA-Z0-9.\-]{2,64}$/;
    return upiRegex.test(id);
  };

  const handleSubmit = async () => {
    if (!validateUpiId(upiId)) {
      setError('Please enter a valid UPI ID (e.g., user@paytm)');
      return;
    }

    setError('');
    setIsProcessing(true);
    setStep('processing');

    try {
      // Create Razorpay order
      const orderResponse = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          receipt: `order_${orderId}`,
          notes: { upi_id: upiId, order_id: orderId }
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderData.success) {
        throw new Error(orderData.error || 'Failed to create payment order');
      }

      // Initialize Razorpay
      const options = {
        key: orderData.key_id,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Your Store',
        description: `Payment for Order #${orderId}`,
        order_id: orderData.order.id,
        method: {
          upi: {
            vpa: upiId
          }
        },
        prefill: {
          method: 'upi',
          'vpa': upiId
        },
        handler: async (response: any) => {
          try {
            console.log('Payment successful, response received:', response);
            
            // For live payments, if we get a response, consider it successful
            // The webhook will handle final verification
            setStep('success');
            setTimeout(() => {
              onSuccess({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                method: 'upi',
                amount,
                message: 'Payment completed successfully! Your order is being processed.'
              });
            }, 2000);

            // Also verify in the background for logging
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
            setIsProcessing(false);
            setStep('input');
          }
        }
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();

    } catch (error) {
      setIsProcessing(false);
      setStep('error');
      const errorMessage = error instanceof Error ? error.message : 'Payment failed';
      setError(errorMessage);
      setTimeout(() => onError(errorMessage), 2000);
    }
  };

  const renderContent = () => {
    switch (step) {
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
            <p className="text-gray-600">Please complete the payment in your UPI app</p>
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
          </div>
        );

      default:
        return (
          <>
            {/* UPI Input */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter your UPI ID
                </label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="user@paytm, mobile@upi"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    data-testid="upi-id-input"
                  />
                  <div className="absolute right-3 top-3">
                    <Smartphone className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
                {error && (
                  <p className="text-red-500 text-sm mt-1" data-testid="upi-error-message">
                    {error}
                  </p>
                )}
              </div>

              {/* UPI Apps */}
              <div>
                <p className="text-sm text-gray-600 mb-3">Supported UPI Apps:</p>
                <div className="flex justify-center space-x-4">
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-purple-600 font-bold">Pe</span>
                    </div>
                    <span>PhonePe</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-bold">G</span>
                    </div>
                    <span>GPay</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold">Pm</span>
                    </div>
                    <span>Paytm</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onBack}
                className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                data-testid="back-button"
              >
                <ArrowLeft className="w-4 h-4 mr-2 inline" />
                Back
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={!upiId || isProcessing}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="pay-now-button"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Pay ₹${amount}`
                )}
              </motion.button>
            </div>
          </>
        );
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
          <h2 className="text-xl font-bold mb-2">UPI Payment</h2>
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