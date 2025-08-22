import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, User, Menu, X, Home, Package, Heart, ShoppingBag, MessageCircle } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { toggleCart } from '../../store/slices/cartSlice';
import { logout } from '../../store/slices/authSlice';
import AuthModal from '../Auth/AuthModal';

interface NavbarProps {
  onNavigate: (page: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const { items } = useSelector((state: RootState) => state.cart);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const navItems = [
    { name: 'Home', icon: Home, page: 'home' },
    { name: 'Products', icon: Package, page: 'products' },
    { name: 'Orders', icon: ShoppingBag, page: 'orders' },
    { name: 'Wishlist', icon: Heart, page: 'wishlist' },
    { name: 'Contact', icon: MessageCircle, page: 'contact' },
  ];

  const handleNavigation = (page: string) => {
    if ((page === 'wishlist' || page === 'account' || page === 'orders') && !user) {
      setShowAuthModal(true);
      return;
    }
    onNavigate(page);
    setIsMenuOpen(false);
  };

  const handleLogout = async () => {
    dispatch(logout());
    onNavigate('home');
  };

  const handleLogoClick = () => {
    onNavigate('home');
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'
        }`}
      >
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Gaming-style Logo */}
            <motion.div
              className="flex items-center cursor-pointer mr-16 group"
              whileHover={{ 
                scale: 1.08,
                transition: { type: 'spring', stiffness: 400 }
              }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogoClick}
            >
              <div className="flex items-center space-x-4">
                <motion.div 
                  className="relative w-12 h-12 bg-gradient-to-r from-yellow-400 to-red-500 rounded-xl flex items-center justify-center shadow-xl overflow-hidden"
                  whileHover={{
                    boxShadow: "0 0 30px rgba(255, 193, 7, 0.7), 0 0 60px rgba(255, 152, 0, 0.4)",
                    background: "linear-gradient(45deg, #FFC107, #FF5722, #E91E63, #9C27B0)"
                  }}
                  animate={{
                    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
                  }}
                  transition={{
                    backgroundPosition: { duration: 3, repeat: Infinity, ease: "linear" }
                  }}
                  style={{
                    backgroundSize: "200% 200%"
                  }}
                >
                  {/* Rotating border effect */}
                  <motion.div
                    className="absolute inset-0 rounded-xl border-2 border-white/30"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  />
                  
                  {/* Icon with special effects */}
                  <motion.div
                    whileHover={{ 
                      rotate: 360,
                      scale: 1.2
                    }}
                    transition={{ duration: 0.6 }}
                  >
                    <Home className="w-7 h-7 text-white relative z-10" />
                  </motion.div>
                  
                  {/* Particle effects */}
                  <motion.div
                    className="absolute top-1 right-1 w-1 h-1 bg-white rounded-full"
                    animate={{ 
                      scale: [1, 1.5, 1],
                      opacity: [0.8, 1, 0.8]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </motion.div>
                
                <motion.span 
                  className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent"
                  whileHover={{
                    background: "linear-gradient(45deg, #FFC107, #FF5722)",
                    backgroundClip: "text",
                    textShadow: "0 0 20px rgba(255, 193, 7, 0.5)"
                  }}
                >
                  Interoo
                </motion.span>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8 xl:space-x-12">
              {navItems.map((item, index) => {
                // Unique gaming effects for each nav item
                const getUniqueEffect = (name: string) => {
                  switch(name) {
                    case 'Home':
                      return {
                        whileHover: { 
                          scale: 1.1, 
                          rotateY: 10,
                          boxShadow: "0 0 25px rgba(255, 193, 7, 0.6)",
                          background: "linear-gradient(45deg, #FFC107, #FF9800)"
                        }
                      };
                    case 'Products':
                      return {
                        whileHover: { 
                          scale: 1.08,
                          rotateX: 5,
                          boxShadow: "0 0 30px rgba(244, 67, 54, 0.5)",
                          background: "linear-gradient(135deg, #f44336, #e91e63)"
                        }
                      };
                    case 'Orders':
                      return {
                        whileHover: { 
                          scale: 1.12,
                          rotateZ: 3,
                          boxShadow: "0 0 20px rgba(76, 175, 80, 0.6)",
                          background: "linear-gradient(90deg, #4caf50, #8bc34a)"
                        }
                      };
                    case 'Wishlist':
                      return {
                        whileHover: { 
                          scale: 1.15,
                          y: -3,
                          boxShadow: "0 10px 25px rgba(233, 30, 99, 0.4)",
                          background: "linear-gradient(180deg, #e91e63, #f44336)"
                        }
                      };
                    case 'Contact':
                      return {
                        whileHover: { 
                          scale: 1.1,
                          rotateY: -8,
                          boxShadow: "0 0 35px rgba(63, 81, 181, 0.5)",
                          background: "linear-gradient(225deg, #3f51b5, #2196f3)"
                        }
                      };
                    default:
                      return { whileHover: { scale: 1.05 } };
                  }
                };

                return (
                  <motion.button
                    key={item.name}
                    onClick={() => handleNavigation(item.page)}
                    className="relative flex items-center space-x-2 text-gray-700 px-3 xl:px-5 py-3 rounded-xl font-medium text-sm xl:text-lg overflow-hidden group"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    {...getUniqueEffect(item.name)}
                    whileTap={{ scale: 0.9 }}
                  >
                    {/* Particle effect background */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.6, ease: "easeInOut" }}
                    />
                    
                    {/* Glowing border effect */}
                    <motion.div
                      className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-yellow-400/50"
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                    
                    {/* Icon with special effects */}
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.8 }}
                      className="relative z-10"
                    >
                      <item.icon className="w-5 h-5 group-hover:text-white transition-colors duration-300" />
                    </motion.div>
                    
                    {/* Text with glow effect */}
                    <motion.span 
                      className="relative z-10 group-hover:text-white transition-colors duration-300"
                      whileHover={{ textShadow: "0 0 10px rgba(255,255,255,0.8)" }}
                    >
                      {item.name}
                    </motion.span>
                    
                    {/* Gaming-style underlighting */}
                    <motion.div
                      className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-yellow-400 to-red-500 rounded-full"
                      initial={{ width: 0 }}
                      whileHover={{ width: '100%' }}
                      transition={{ duration: 0.3 }}
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-6">
              {/* User Profile */}
              {user ? (
                <motion.button
                  onClick={() => handleNavigation('account')}
                  className="flex items-center space-x-3 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName || user.email}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                  <span className="hidden sm:block text-lg font-medium text-gray-700">
                    {user?.fullName || user?.email || 'User'}
                  </span>
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-yellow-600 transition-colors px-4 py-3 rounded-lg"
                >
                  <User className="w-6 h-6" />
                  <span className="hidden sm:block font-medium text-lg">Sign In</span>
                </motion.button>
              )}

              {/* Gaming-style Cart */}
              <motion.button
                onClick={() => dispatch(toggleCart())}
                className="relative p-3 text-gray-700 rounded-xl overflow-hidden group"
                whileHover={{ 
                  scale: 1.1,
                  boxShadow: "0 0 25px rgba(255, 193, 7, 0.5)",
                  background: "linear-gradient(135deg, #FFC107, #FF9800)"
                }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.3 }}
              >
                {/* Pulse effect background */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 opacity-0 group-hover:opacity-100"
                  initial={{ scale: 0 }}
                  whileHover={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                />
                
                {/* Shopping cart with rotation effect */}
                <motion.div
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                  className="relative z-10"
                >
                  <ShoppingCart className="w-7 h-7 group-hover:text-white transition-colors duration-300" />
                </motion.div>
                
                {/* Enhanced cart count badge */}
                {cartItemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0, rotate: 180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    whileHover={{ 
                      scale: 1.2,
                      boxShadow: "0 0 15px rgba(239, 68, 68, 0.6)" 
                    }}
                    className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm rounded-full w-7 h-7 flex items-center justify-center font-bold shadow-lg border-2 border-white"
                  >
                    <motion.span
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {cartItemCount}
                    </motion.span>
                  </motion.span>
                )}
                
                {/* Particle effects */}
                <motion.div
                  className="absolute top-1 left-1 w-1 h-1 bg-yellow-300 rounded-full opacity-0 group-hover:opacity-100"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                <motion.div
                  className="absolute bottom-1 right-1 w-1 h-1 bg-orange-400 rounded-full opacity-0 group-hover:opacity-100"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                />
              </motion.button>

              {/* Mobile Menu Button */}
              <motion.button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-3 text-gray-700 hover:text-yellow-600 transition-colors rounded-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden bg-white/95 backdrop-blur-md border-t border-gray-200"
            >
              <div className="px-4 py-6 space-y-4">
                {/* Mobile Navigation Items */}
                <div className="space-y-2">
                  {navItems.map((item) => (
                    <motion.button
                      key={item.name}
                      onClick={() => handleNavigation(item.page)}
                      className="flex items-center space-x-3 py-4 text-gray-700 hover:text-yellow-600 transition-colors w-full text-left rounded-lg hover:bg-yellow-50 px-4"
                      whileHover={{ x: 5 }}
                    >
                      <item.icon className="w-6 h-6" />
                      <span className="font-medium text-lg">{item.name}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Auth Modal */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
};

export default Navbar;
