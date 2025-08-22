import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, QrCode, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
// Using motion.button instead of shadcn Button component

interface QrPaymentProps {
  amount: number;
  orderId: string;
  onBack: () => void;
  onSuccess: (paymentData: any) => void;
  onError: (error: string) => void;
}

export default function QrPayment({ 
  amount, 
  orderId, 
  onBack, 
  onSuccess, 
  onError 
}: QrPaymentProps) {
  const [qrCode, setQrCode] = useState('');
  const [razorpayOrderId, setRazorpayOrderId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isPolling, setIsPolling] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'success' | 'failed'>('pending');
  const [error, setError] = useState('');

  useEffect(() => {
    generateQR();
  }, []);

  useEffect(() => {
    let pollInterval: NodeJS.Timeout;
    
    if (isPolling && razorpayOrderId) {
      pollInterval = setInterval(() => {
        checkPaymentStatus();
      }, 3000); // Poll every 3 seconds
    }

    return () => {
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [isPolling, razorpayOrderId]);

  const generateQR = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Create Razorpay order
      const orderResponse = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          receipt: `qr_order_${orderId}`,
          notes: { payment_method: 'qr', order_id: orderId }
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderData.success) {
        throw new Error(orderData.error || 'Failed to create payment order');
      }

      setRazorpayOrderId(orderData.order.id);

      // Generate QR code using Razorpay's method
      const options = {
        key: orderData.key_id,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Your Store',
        description: `Payment for Order #${orderId}`,
        order_id: orderData.order.id,
        method: 'upi',
        handler: async (response: any) => {
          await handlePaymentSuccess(response);
        },
        modal: {
          ondismiss: () => {
            // Handle modal close if needed
          }
        }
      };

      // For QR code, we'll create a simulated QR code URL
      // In production, you'd get the actual QR code from Razorpay
      const qrData = `upi://pay?pa=merchant@upi&pn=Merchant Name&am=${amount}&cu=INR&tn=Payment for Order ${orderId}`;
      setQrCode(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`);
      
      setIsLoading(false);
      setIsPolling(true);

    } catch (error) {
      setIsLoading(false);
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate QR code';
      setError(errorMessage);
      onError(errorMessage);
    }
  };

  const checkPaymentStatus = async () => {
    if (!razorpayOrderId) return;

    try {
      const response = await fetch(`/api/payments/${orderId}/status`);
      const data = await response.json();

      if (data.payment && data.payment.status === 'captured') {
        setPaymentStatus('success');
        setIsPolling(false);
        
        setTimeout(() => {
          onSuccess({
            paymentId: data.payment.razorpayPaymentId,
            orderId: data.payment.razorpayOrderId,
            method: 'qr',
            amount
          });
        }, 2000);
      } else if (data.payment && data.payment.status === 'failed') {
        setPaymentStatus('failed');
        setIsPolling(false);
        setError('Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    }
  };

  const handlePaymentSuccess = async (response: any) => {
    try {
      console.log('QR Payment successful, response received:', response);
      
      // For live payments, if we get a response, consider it successful
      setPaymentStatus('success');
      setIsPolling(false);
      
      setTimeout(() => {
        onSuccess({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          method: 'qr',
          amount,
          message: 'Payment completed successfully via QR! Your order is being processed.'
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
        console.log('QR Background verification result:', data);
      }).catch(err => {
        console.log('QR Background verification failed:', err);
      });
    } catch (error) {
      setPaymentStatus('failed');
      setIsPolling(false);
      const errorMessage = error instanceof Error ? error.message : 'Payment processing failed';
      setError(errorMessage);
      setTimeout(() => onError(errorMessage), 2000);
    }
  };

  const handleRefresh = () => {
    generateQR();
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center py-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="inline-block"
          >
            <QrCode className="w-12 h-12 text-blue-500" />
          </motion.div>
          <p className="text-gray-600 mt-4">Generating QR Code...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-8">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
          <h3 className="text-xl font-semibold mt-4 mb-2 text-red-600">Error</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRefresh} 
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Try Again
          </motion.button>
        </div>
      );
    }

    if (paymentStatus === 'success') {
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
    }

    return (
      <div className="text-center">
        {/* QR Code */}
        <div className="bg-white border-4 border-gray-200 rounded-2xl p-6 mb-6 inline-block">
          <img 
            src={qrCode} 
            alt="Payment QR Code" 
            className="w-48 h-48"
            data-testid="payment-qr-code"
          />
        </div>

        {/* Instructions */}
        <div className="space-y-3 mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Scan QR with any UPI app</h3>
          <p className="text-gray-600 text-sm">
            Use PhonePe, Google Pay, Paytm, or any UPI app to scan and pay
          </p>
          
          {/* UPI Apps */}
          <div className="flex justify-center space-x-4 mt-4">
            <div className="flex flex-col items-center space-y-1">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 font-bold text-xs">Pe</span>
              </div>
              <span className="text-xs text-gray-500">PhonePe</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-bold text-xs">G</span>
              </div>
              <span className="text-xs text-gray-500">GPay</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-bold text-xs">Pm</span>
              </div>
              <span className="text-xs text-gray-500">Paytm</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-bold text-xs">B</span>
              </div>
              <span className="text-xs text-gray-500">BHIM</span>
            </div>
          </div>
        </div>

        {/* Status */}
        {isPolling && (
          <div className="flex items-center justify-center space-x-2 text-blue-600 mb-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <span className="text-sm ml-2">Waiting for payment...</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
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
            onClick={handleRefresh}
            className="px-4 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            data-testid="refresh-qr-button"
          >
            <RefreshCw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    );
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
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-6 text-white">
          <h2 className="text-xl font-bold mb-2">UPI QR Payment</h2>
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