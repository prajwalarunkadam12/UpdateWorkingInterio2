import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Eye, Heart, Zap } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { addToCart } from '../../store/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../../store/slices/wishlistSlice';
import type { Product } from '@shared/schema';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView, onBuyNow }) => {
  const dispatch = useDispatch();
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);
  const isInWishlist = wishlistItems.some(item => item.id === product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(addToCart(product));
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInWishlist) {
      dispatch(removeFromWishlist(product.id));
    } else {
      dispatch(addToWishlist(product));
    }
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Navigate to streamlined checkout
    window.dispatchEvent(new CustomEvent('navigate-to-streamlined-checkout', { 
      detail: { product } 
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateX: 15 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      whileHover={{ 
        y: -10,
        rotateY: 5,
        scale: 1.02,
        boxShadow: "0 25px 50px rgba(0,0,0,0.25), 0 0 30px rgba(255,193,7,0.3)",
        transition: { duration: 0.3 }
      }}
      whileTap={{ 
        scale: 0.95,
        rotateY: 0,
        transition: { duration: 0.1 }
      }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      viewport={{ once: true }}
      className="relative bg-gradient-to-br from-white to-gray-50 rounded-2xl overflow-hidden shadow-lg group cursor-pointer w-full border border-gray-100"
      onClick={() => onQuickView(product)}
      style={{ perspective: "1000px" }}
    >
      {/* Gaming-style glowing border */}
      <motion.div 
        className="absolute inset-0 rounded-2xl border-2 border-transparent"
        whileHover={{ 
          borderColor: "rgb(255, 193, 7)",
          boxShadow: "inset 0 0 20px rgba(255, 193, 7, 0.2)"
        }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Particle effect overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute top-4 left-4 w-2 h-2 bg-yellow-400 rounded-full opacity-80 animate-pulse" />
        <div className="absolute top-8 right-8 w-1 h-1 bg-red-500 rounded-full opacity-60 animate-ping" />
        <div className="absolute bottom-6 left-6 w-1.5 h-1.5 bg-blue-500 rounded-full opacity-70 animate-bounce" />
      </motion.div>

      <div className="relative overflow-hidden">
        <motion.img
          src={product.images?.[0] || '/placeholder.jpg'}
          alt={product.name}
          className="w-full h-48 sm:h-56 md:h-64 object-cover"
          whileHover={{ 
            scale: 1.15,
            filter: "brightness(1.1) contrast(1.1) saturate(1.2)"
          }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
        
        {/* Gaming-style scan line effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-b from-transparent via-white/20 to-transparent h-2 opacity-0 group-hover:opacity-100"
          initial={{ y: '-100%' }}
          whileHover={{ y: '400%' }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
        {product.originalPrice && (
          <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
            {Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)}% OFF
          </div>
        )}
        <div className="absolute top-4 right-4 space-y-3 opacity-0 group-hover:opacity-100 transition-all duration-500">
          <motion.button
            initial={{ x: 20, opacity: 0 }}
            whileHover={{ 
              scale: 1.2, 
              rotate: 360,
              boxShadow: "0 0 20px rgba(59, 130, 246, 0.5)"
            }}
            whileTap={{ scale: 0.8 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-full hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-xl border-2 border-white/20"
          >
            <Eye className="w-5 h-5 text-white" />
          </motion.button>
          <motion.button
            initial={{ x: 20, opacity: 0 }}
            whileHover={{ 
              scale: 1.2,
              y: -2,
              boxShadow: isInWishlist ? "0 0 25px rgba(239, 68, 68, 0.6)" : "0 0 20px rgba(107, 114, 128, 0.5)"
            }}
            whileTap={{ scale: 0.8 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            onClick={handleWishlistToggle}
            className={`p-3 rounded-full shadow-xl border-2 border-white/20 transition-all duration-300 ${
              isInWishlist
                ? 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600'
                : 'bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900'
            }`}
          >
            <motion.div
              animate={{ scale: isInWishlist ? [1, 1.3, 1] : 1 }}
              transition={{ duration: 0.3 }}
            >
              <Heart className={`w-5 h-5 text-white ${isInWishlist ? 'fill-current' : ''}`} />
            </motion.div>
          </motion.button>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 line-clamp-1">{product.name}</h3>
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            <span className="text-sm text-gray-600">{product.rating}</span>
          </div>
        </div>
        
        <p className="text-gray-600 mb-4 line-clamp-2">{product.description}</p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xl sm:text-2xl font-bold text-gray-900">₹{Number(product.price).toLocaleString('en-IN')}</span>
            {product.originalPrice && (
              <span className="text-sm sm:text-lg text-gray-500 line-through">₹{Number(product.originalPrice).toLocaleString('en-IN')}</span>
            )}
          </div>
          <span className="text-xs sm:text-sm text-gray-500">{product.reviewCount} reviews</span>
        </div>

        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
          <motion.button
            whileHover={{ 
              scale: 1.05,
              boxShadow: "0 10px 30px rgba(0,0,0,0.3), 0 0 20px rgba(107, 114, 128, 0.4)",
              y: -2
            }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddToCart}
            className="flex-1 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white py-3 sm:py-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center space-x-2 text-sm sm:text-base border border-gray-700 relative overflow-hidden group"
          >
            {/* Button glow effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              initial={{ x: '-100%' }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.6 }}
            />
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.div>
            <span className="relative z-10">Add to Cart</span>
          </motion.button>
          
          <motion.button
            whileHover={{ 
              scale: 1.08,
              boxShadow: "0 15px 40px rgba(255,193,7,0.4), 0 0 30px rgba(255,152,0,0.6)",
              y: -3
            }}
            whileTap={{ scale: 0.92 }}
            onClick={handleBuyNow}
            className="flex-1 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 hover:from-yellow-600 hover:via-orange-600 hover:to-red-600 text-white py-3 sm:py-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center space-x-2 shadow-xl text-sm sm:text-base relative overflow-hidden group"
          >
            {/* Lightning effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100"
              initial={{ x: '-100%', skewX: -45 }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            />
            <motion.div
              whileHover={{ 
                rotate: [0, -10, 10, 0],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 0.5 }}
            >
              <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.div>
            <span className="relative z-10 group-hover:text-yellow-100">Buy Now</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;