import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Smartphone, 
  QrCode, 
  CreditCard, 
  Truck,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';
// Using motion.button instead of shadcn Button component

interface PaymentOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  badge: string;
  badgeColor: string;
  available: boolean;
}

interface PaymentOptionsProps {
  onSelectPayment: (method: string) => void;
  amount: number;
  onClose: () => void;
}

const paymentOptions: PaymentOption[] = [
  {
    id: 'upi_payment',
    name: 'UPI Payment',
    description: 'Pay instantly with any UPI app',
    icon: <Smartphone className="w-6 h-6" />,
    badge: 'Instant',
    badgeColor: 'text-green-600',
    available: true,
  },
  {
    id: 'card_payment',
    name: 'Credit/Debit Card',
    description: 'Pay securely with your card',
    icon: <CreditCard className="w-6 h-6" />,
    badge: 'Secure',
    badgeColor: 'text-blue-600',
    available: true,
  },
  {
    id: 'cod',
    name: 'Cash on Delivery',
    description: 'Pay when your order arrives',
    icon: <Truck className="w-6 h-6" />,
    badge: 'Convenient',
    badgeColor: 'text-orange-600',
    available: true,
  },
];

export default function PaymentOptions({ onSelectPayment, amount, onClose }: PaymentOptionsProps) {
  const [selectedOption, setSelectedOption] = useState<string>('');

  const handleSelect = (optionId: string) => {
    setSelectedOption(optionId);
  };

  const handleProceed = () => {
    if (selectedOption) {
      onSelectPayment(selectedOption);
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
        <div className="bg-gradient-to-r from-red-500 to-orange-500 p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Payment Options</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
              data-testid="close-payment-modal"
            >
              ✕
            </button>
          </div>
          
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-2xl font-bold">₹{amount}</div>
            <div className="text-sm opacity-90">Choose Payment Method</div>
          </div>
        </div>

        {/* Payment Options */}
        <div className="p-4 space-y-3">
          {paymentOptions.map((option) => (
            <motion.div
              key={option.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                selectedOption === option.id
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handleSelect(option.id)}
              data-testid={`payment-option-${option.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    option.id === 'upi_payment' ? 'bg-green-100 text-green-600' :
                    option.id === 'card_payment' ? 'bg-blue-100 text-blue-600' :
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {option.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">{option.name}</div>
                    <div className="text-sm text-gray-600">{option.description}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-xs px-2 py-1 rounded-full bg-gray-100 ${option.badgeColor}`}>
                    {option.badge}
                  </span>
                  {selectedOption === option.id && (
                    <CheckCircle className="w-5 h-5 text-red-500" />
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleProceed}
            disabled={!selectedOption}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="proceed-payment-button"
          >
            Proceed to Payment
          </motion.button>
          
          <div className="text-center text-xs text-gray-500 mt-2">
            Secure payment powered by Razorpay
          </div>
        </div>
      </motion.div>
    </div>
  );
}