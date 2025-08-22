import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Home, 
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Loader,
  Shield,
  Trash2,
  Clock,
  UserCheck
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ProfileService from '../../lib/profileService';

const authSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  address: z.string().min(10, 'Please enter your complete address'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pinCode: z.string().min(6, 'PIN code must be 6 digits').max(6, 'PIN code must be 6 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type AuthFormData = z.infer<typeof authSchema>;

interface CheckoutAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (userData: AuthFormData) => void;
  productName?: string;
}

const CheckoutAuthModal: React.FC<CheckoutAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  productName
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'social' | 'quickLogin'>('social');
  const [savedProfiles, setSavedProfiles] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    mode: 'onChange',
  });

  const handleSocialLogin = async (provider: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate social login - replace with actual implementation
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock user data for demo - replace with real social login data
      const mockUserData: AuthFormData = {
        fullName: `${provider} User`,
        email: `user@${provider.toLowerCase()}.com`,
        phone: '9876543210',
        address: '123 Main Street, Tech City',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400001',
        password: 'social_login'
      };
      
      // Save to profile system
      await ProfileService.saveUserProfile(mockUserData);
      
      onAuthSuccess(mockUserData);
    } catch (err) {
      setError(`Failed to sign in with ${provider}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: AuthFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      // Simulate API call - replace with actual authentication
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Save to profile system
      await ProfileService.saveUserProfile(data);
      
      onAuthSuccess(data);
    } catch (err) {
      setError('Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (profile: any) => {
    setIsLoading(true);
    setError(null);

    try {
      const success = await ProfileService.quickLogin(profile);
      if (success) {
        const userData: AuthFormData = {
          fullName: profile.fullName,
          email: profile.email,
          phone: profile.phone,
          address: profile.address,
          city: profile.city,
          state: profile.state,
          pinCode: profile.pinCode,
          password: 'quick_login'
        };
        onAuthSuccess(userData);
      } else {
        setError('Quick login failed. Please try again.');
      }
    } catch (err) {
      setError('Quick login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProfile = (email: string) => {
    ProfileService.deleteProfile(email);
    const updatedProfiles = ProfileService.getSavedProfiles();
    setSavedProfiles(updatedProfiles);
    
    if (updatedProfiles.length === 0) {
      setAuthMode('social');
    }
  };

  const resetForm = () => {
    reset();
    setError(null);
    setAuthMode('social');
  };

  // Load saved profiles on component mount
  React.useEffect(() => {
    if (isOpen) {
      const profiles = ProfileService.getSavedProfiles();
      setSavedProfiles(profiles);
      
      // If there are saved profiles and quick login is enabled, show quick login first
      if (profiles.length > 0 && ProfileService.isQuickLoginEnabled()) {
        setAuthMode('quickLogin');
      }
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              {/* Close Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 rounded-full p-2 z-10 transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </motion.button>

              <div className="p-8">
                {/* Header */}
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    Secure Checkout
                  </h2>
                  <p className="text-gray-600">
                    {productName ? `Continue purchasing ${productName}` : 'Complete your purchase securely'}
                  </p>
                </div>

                {/* Error Display */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl"
                  >
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <p className="text-red-800 text-sm font-medium">{error}</p>
                    </div>
                  </motion.div>
                )}

                {/* Quick Login with Saved Profiles */}
                {authMode === 'quickLogin' && savedProfiles.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="text-center mb-6">
                      <UserCheck className="w-12 h-12 text-green-600 mx-auto mb-3" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome Back!</h3>
                      <p className="text-gray-600">Choose a saved profile to continue quickly</p>
                    </div>

                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {savedProfiles.map((profile, index) => (
                        <motion.div
                          key={profile.email}
                          whileHover={{ scale: 1.02 }}
                          className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer"
                          onClick={() => handleQuickLogin(profile)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                <span className="text-white font-semibold text-lg">
                                  {profile.fullName.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{profile.fullName}</h4>
                                <p className="text-sm text-gray-600">{profile.email}</p>
                                <p className="text-xs text-gray-500 flex items-center mt-1">
                                  <Clock className="w-3 h-3 mr-1" />
                                  Last used: {new Date(profile.lastUsed).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteProfile(profile.email);
                                }}
                                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Remove this profile"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              <ArrowRight className="w-5 h-5 text-gray-400" />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="flex items-center my-4">
                      <div className="flex-1 border-t border-gray-300"></div>
                      <span className="px-4 text-gray-500 text-sm">or</span>
                      <div className="flex-1 border-t border-gray-300"></div>
                    </div>

                    <div className="space-y-2">
                      <button
                        onClick={() => setAuthMode('social')}
                        className="w-full py-3 px-4 border border-blue-600 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors font-medium"
                        data-testid="button-new-account"
                      >
                        Create New Account
                      </button>
                      <button
                        onClick={() => setAuthMode('login')}
                        className="w-full py-3 px-4 text-gray-600 hover:text-gray-800 transition-colors font-medium"
                        data-testid="button-different-login"
                      >
                        Sign in with different account
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Social Login Options */}
                {authMode === 'social' && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-3">
                      <button
                        onClick={() => handleSocialLogin('Google')}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center space-x-3 py-4 px-6 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
                        data-testid="button-google-login"
                      >
                        <img 
                          src="https://developers.google.com/identity/images/g-logo.png" 
                          alt="Google" 
                          className="w-5 h-5"
                        />
                        <span className="font-medium text-gray-700">Continue with Google</span>
                      </button>

                      <button
                        onClick={() => handleSocialLogin('Facebook')}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center space-x-3 py-4 px-6 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
                        data-testid="button-facebook-login"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        <span className="font-medium">Continue with Facebook</span>
                      </button>

                      <button
                        onClick={() => handleSocialLogin('Apple')}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center space-x-3 py-4 px-6 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50"
                        data-testid="button-apple-login"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>
                        </svg>
                        <span className="font-medium">Continue with Apple</span>
                      </button>
                    </div>

                    <div className="flex items-center my-6">
                      <div className="flex-1 border-t border-gray-300"></div>
                      <span className="px-4 text-gray-500 text-sm">or</span>
                      <div className="flex-1 border-t border-gray-300"></div>
                    </div>

                    <button
                      onClick={() => setAuthMode('register')}
                      className="w-full py-4 px-6 border-2 border-blue-600 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors font-medium"
                      data-testid="button-manual-signup"
                    >
                      Sign up with Email
                    </button>

                    <p className="text-center text-gray-600 text-sm mt-4">
                      Already have an account?{' '}
                      <button
                        onClick={() => setAuthMode('login')}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Sign In
                      </button>
                    </p>
                  </motion.div>
                )}

                {/* Manual Registration Form */}
                {authMode === 'register' && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      {/* Personal Information */}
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
                            disabled={isLoading}
                            data-testid="input-fullname"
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
                            disabled={isLoading}
                            data-testid="input-email"
                          />
                          {errors.email && (
                            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            <Phone className="w-4 h-4 inline mr-1" />
                            Mobile Number
                          </label>
                          <input
                            type="tel"
                            {...register('phone')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter mobile number"
                            disabled={isLoading}
                            data-testid="input-phone"
                          />
                          {errors.phone && (
                            <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            <MapPin className="w-4 h-4 inline mr-1" />
                            PIN Code
                          </label>
                          <input
                            {...register('pinCode')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter PIN code"
                            maxLength={6}
                            disabled={isLoading}
                            data-testid="input-pincode"
                          />
                          {errors.pinCode && (
                            <p className="text-red-500 text-xs mt-1">{errors.pinCode.message}</p>
                          )}
                        </div>
                      </div>

                      {/* Address Information */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <Home className="w-4 h-4 inline mr-1" />
                          Complete Address
                        </label>
                        <textarea
                          {...register('address')}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter your complete address"
                          disabled={isLoading}
                          data-testid="input-address"
                        />
                        {errors.address && (
                          <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            City
                          </label>
                          <input
                            {...register('city')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter city"
                            disabled={isLoading}
                            data-testid="input-city"
                          />
                          {errors.city && (
                            <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            State
                          </label>
                          <input
                            {...register('state')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter state"
                            disabled={isLoading}
                            data-testid="input-state"
                          />
                          {errors.state && (
                            <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>
                          )}
                        </div>
                      </div>

                      {/* Password */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          <Lock className="w-4 h-4 inline mr-1" />
                          Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            {...register('password')}
                            className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Create a password"
                            disabled={isLoading}
                            data-testid="input-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            disabled={isLoading}
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                        {errors.password && (
                          <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                        )}
                      </div>

                      {/* Submit Button */}
                      <motion.button
                        whileHover={{ scale: isLoading ? 1 : 1.02 }}
                        whileTap={{ scale: isLoading ? 1 : 0.98 }}
                        type="submit"
                        disabled={!isValid || isLoading}
                        className={`w-full py-4 rounded-xl font-semibold transition-colors flex items-center justify-center space-x-2 ${
                          isValid && !isLoading
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        data-testid="button-register"
                      >
                        {isLoading ? (
                          <>
                            <Loader className="w-5 h-5 animate-spin" />
                            <span>Creating Account...</span>
                          </>
                        ) : (
                          <>
                            <span>Create Account & Continue</span>
                            <ArrowRight className="w-5 h-5" />
                          </>
                        )}
                      </motion.button>
                    </form>

                    <div className="mt-6 text-center">
                      <button
                        onClick={() => setAuthMode('social')}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                        disabled={isLoading}
                      >
                        ← Back to social login
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Login Form (simplified) */}
                {authMode === 'login' && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your email"
                        data-testid="input-login-email"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                      </label>
                      <input
                        type="password"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your password"
                        data-testid="input-login-password"
                      />
                    </div>
                    <button
                      onClick={() => {
                        // Simulate login success
                        const mockUserData: AuthFormData = {
                          fullName: 'Existing User',
                          email: 'user@example.com',
                          phone: '9876543210',
                          address: '123 Main Street, Tech City',
                          city: 'Mumbai',
                          state: 'Maharashtra',
                          pinCode: '400001',
                          password: 'existing_user'
                        };
                        onAuthSuccess(mockUserData);
                      }}
                      className="w-full py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
                      data-testid="button-login"
                    >
                      Sign In & Continue
                    </button>
                    <div className="text-center">
                      <button
                        onClick={() => setAuthMode('social')}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        ← Back to social login
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Loading State */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 bg-white/80 flex items-center justify-center z-10"
                  >
                    <div className="text-center">
                      <Loader className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
                      <p className="text-gray-600">Authenticating...</p>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CheckoutAuthModal;