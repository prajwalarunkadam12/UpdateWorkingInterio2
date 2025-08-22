import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Truck, CheckCircle, Loader2 } from 'lucide-react';
// Using motion.button instead of shadcn Button component

interface CodConfirmationProps {
  amount: number;
  orderId: string;
  onBack: () => void;
  onSuccess: (paymentData: any) => void;
  onError: (error: string) => void;
}

export default function CodConfirmation({ 
  amount, 
  orderId, 
  onBack, 
  onSuccess, 
  onError 
}: CodConfirmationProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleConfirm = async () => {
    setIsConfirming(true);

    try {
      const response = await fetch('/api/payments/cod-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });

      const data = await response.json();

      if (data.success) {
        setIsConfirmed(true);
        setTimeout(() => {
          onSuccess({
            orderId,
            method: 'cod',
            amount,
            message: 'Order confirmed for Cash on Delivery'
          });
        }, 2000);
      } else {
        throw new Error(data.error || 'Failed to confirm COD order');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to confirm order';
      onError(errorMessage);
    } finally {
      setIsConfirming(false);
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
        <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white">
          <h2 className="text-xl font-bold mb-2">Cash on Delivery</h2>
          <div className="text-2xl font-bold">₹{amount}</div>
        </div>

        {/* Content */}
        <div className="p-6">
          {isConfirmed ? (
            <div className="text-center py-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              </motion.div>
              <h3 className="text-xl font-semibold mt-4 mb-2 text-green-600">Order Confirmed!</h3>
              <p className="text-gray-600">Your order will be delivered with Cash on Delivery option</p>
            </div>
          ) : (
            <>
              {/* COD Icon */}
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Truck className="w-10 h-10 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Cash on Delivery</h3>
                <p className="text-gray-600 text-sm">Pay when your order is delivered to your doorstep</p>
              </div>

              {/* Order Details */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <h4 className="font-semibold text-gray-800 mb-3">Order Summary</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order ID:</span>
                    <span className="font-medium">#{orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-medium text-orange-600">Cash on Delivery</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Amount:</span>
                    <span>₹{amount}</span>
                  </div>
                </div>
              </div>

              {/* COD Benefits */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-3">Benefits of COD:</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>No need to pay online</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Inspect product before payment</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Pay exact cash to delivery person</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>No additional charges</span>
                  </div>
                </div>
              </div>

              {/* Important Note */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
                <p className="text-amber-800 text-sm">
                  <strong>Note:</strong> Please keep exact change ready. Our delivery partner may not have change for large denominations.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onBack}
                  className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                  data-testid="back-button"
                  disabled={isConfirming}
                >
                  <ArrowLeft className="w-4 h-4 mr-2 inline" />
                  Back
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleConfirm}
                  disabled={isConfirming}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  data-testid="confirm-cod-button"
                >
                  {isConfirming ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin inline" />
                      Confirming...
                    </>
                  ) : (
                    `Confirm COD Order`
                  )}
                </motion.button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}