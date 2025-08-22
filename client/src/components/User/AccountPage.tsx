import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Package, Heart, Settings, LogOut, Edit, Camera, ShoppingBag, Save, X } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { logout, setUser, updateAvatar } from '../../store/slices/authSlice';
import { MockAuthService } from '../../utils/mockAuth';
import ProfileService from '../../lib/profileService';
import OrdersPage from './OrdersPage';

const AccountPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    dateOfBirth: '',
    address: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [settings, setSettings] = useState({
    notifications: {
      emailOrders: true,
      promotionalEmails: true,
      smsNotifications: false
    },
    privacy: {
      publicProfile: true,
      sharePurchaseHistory: false
    }
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);
  const { orders } = useSelector((state: RootState) => state.orders);

  const handleLogout = () => {
    dispatch(logout());
  };

  const handleEditProfile = () => {
    setProfileForm({
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      dateOfBirth: '',
      address: typeof user?.address === 'string' ? user.address : ''
    });
    setIsEditingProfile(true);
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setProfileForm({
      fullName: '',
      phone: '',
      dateOfBirth: '',
      address: ''
    });
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const updatedUser = await MockAuthService.updateProfile(user.id, {
        fullName: profileForm.fullName,
        phone: profileForm.phone,
        address: profileForm.address
      });
      
      // Also update the profile service for quick login
      if (user.email) {
        ProfileService.updateProfile(user.email, {
          fullName: profileForm.fullName,
          phone: profileForm.phone,
          address: profileForm.address,
        });
      }
      
      dispatch(setUser(updatedUser));
      setIsEditingProfile(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfileForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic validation
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      alert('Image size should be less than 5MB');
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    setIsUploadingImage(true);
    try {
      // Convert to base64 for demonstration (in a real app, you'd upload to a server)
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Update Redux store with new avatar
        dispatch(updateAvatar(base64String));
        setIsUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading image:', error);
      setIsUploadingImage(false);
    }
  };

  const removeProfileImage = () => {
    // Remove avatar from Redux store
    dispatch(updateAvatar(null));
  };

  const handleSettingChange = (category: 'notifications' | 'privacy', setting: string, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));
    
    // Auto-save settings with debounce
    setTimeout(() => {
      saveSettings();
    }, 500);
  };

  const saveSettings = async () => {
    setIsSavingSettings(true);
    setSettingsMessage(null);
    
    try {
      // Simulate API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would save to your backend
      localStorage.setItem('userSettings', JSON.stringify(settings));
      
      setSettingsMessage('Settings saved successfully!');
      setTimeout(() => setSettingsMessage(null), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setSettingsMessage('Failed to save settings. Please try again.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleDeleteAccount = () => {
    const isConfirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.\n\nAll your data including orders, wishlist, and profile information will be permanently removed.'
    );
    
    if (isConfirmed) {
      const doubleConfirm = window.confirm(
        'This is your final warning. Are you absolutely sure you want to delete your account?'
      );
      
      if (doubleConfirm) {
        // In a real app, you would call an API to delete the account
        alert('Account deletion functionality would be implemented here. For demo purposes, this is just a simulation.');
        // For demo, we'll just log out the user
        dispatch(logout());
      }
    }
  };

  // Load settings on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <User className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign in to view your account</h2>
          <p className="text-gray-600">Access your profile, orders, and preferences</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'orders', name: 'Orders', icon: Package },
    { id: 'orders-page', name: 'Order History', icon: ShoppingBag },
    { id: 'wishlist', name: 'Wishlist', icon: Heart },
    { id: 'quick-login', name: 'Quick Login', icon: User },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  const mockOrders = [
    {
      id: 'ORD-001',
      date: '2025-01-15',
      status: 'Delivered',
      total: 1299,
      items: 2,
    },
    {
      id: 'ORD-002',
      date: '2025-01-10',
      status: 'Shipped',
      total: 599,
      items: 1,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  {user?.avatarUrl ? (
                    <>
                      <img
                        src={user.avatarUrl}
                        alt={user?.fullName || 'Profile'}
                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                      />
                      <div className="absolute bottom-0 right-0 flex space-x-1">
                        <label className="bg-yellow-600 text-white p-1 rounded-full hover:bg-yellow-700 transition-colors cursor-pointer">
                          <Camera className="w-4 h-4" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            disabled={isUploadingImage}
                          />
                        </label>
                        <button
                          onClick={removeProfileImage}
                          className="bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition-colors"
                          title="Remove image"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
                        <User className="w-8 h-8 text-gray-400" />
                      </div>
                      <label className="absolute bottom-0 right-0 bg-yellow-600 text-white p-1 rounded-full hover:bg-yellow-700 transition-colors cursor-pointer">
                        <Camera className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          disabled={isUploadingImage}
                        />
                      </label>
                    </div>
                  )}
                  {isUploadingImage && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    </div>
                  )}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mt-4">{user?.fullName || 'User'}</h3>
                <p className="text-gray-600">{user?.email}</p>
                {!user?.avatarUrl && (
                  <p className="text-sm text-gray-500 mt-2">Click camera icon to add profile picture</p>
                )}
              </div>

              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="font-medium">{tab.name}</span>
                  </button>
                ))}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Sign Out</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm p-6">
              {activeTab === 'profile' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Profile Information</h2>
                    {!isEditingProfile ? (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleEditProfile}
                        className="flex items-center space-x-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit Profile</span>
                      </motion.button>
                    ) : (
                      <div className="flex space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleCancelEdit}
                          className="flex items-center space-x-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                          <span>Cancel</span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleSaveProfile}
                          disabled={isLoading}
                          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Save className="w-4 h-4" />
                          <span>{isLoading ? 'Saving...' : 'Save'}</span>
                        </motion.button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        name="fullName"
                        value={isEditingProfile ? profileForm.fullName : (user?.fullName || '')}
                        onChange={handleInputChange}
                        readOnly={!isEditingProfile}
                        className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
                          isEditingProfile ? 'bg-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent' : 'bg-gray-50'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        readOnly
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={isEditingProfile ? profileForm.phone : (user?.phone || '')}
                        onChange={handleInputChange}
                        readOnly={!isEditingProfile}
                        placeholder={isEditingProfile ? "Enter phone number" : "No phone number"}
                        className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
                          isEditingProfile ? 'bg-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent' : 'bg-gray-50'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={profileForm.dateOfBirth}
                        onChange={handleInputChange}
                        readOnly={!isEditingProfile}
                        className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
                          isEditingProfile ? 'bg-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent' : 'bg-gray-50'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                    <textarea
                      rows={3}
                      name="address"
                      value={isEditingProfile ? profileForm.address : (typeof user?.address === 'string' ? user.address : '')}
                      onChange={handleInputChange}
                      readOnly={!isEditingProfile}
                      placeholder={isEditingProfile ? "Enter your address" : "No address added"}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
                        isEditingProfile ? 'bg-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent' : 'bg-gray-50'
                      }`}
                    />
                  </div>

                  {/* Save Button - only show when editing */}
                  {isEditingProfile && (
                    <div className="mt-8 pt-6 border-t border-gray-200">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSaveProfile}
                        disabled={isLoading}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-4 rounded-xl font-semibold text-lg transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                        <Save className="w-5 h-5" />
                        <span>{isLoading ? 'Saving Profile...' : 'Save Profile'}</span>
                      </motion.button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Order History</h2>
                  {orders.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">No orders yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.slice(0, 3).map((order) => (
                        <div key={order.id} className="border border-gray-200 rounded-lg p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="font-semibold text-gray-900">Order {order.id}</h3>
                              <p className="text-gray-600">
                                Placed on {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              order.status === 'delivered' 
                                ? 'bg-green-100 text-green-800'
                                : order.status === 'shipped'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-gray-600">{order.items.length} items</p>
                              <p className="font-semibold text-gray-900">₹{order.total.toLocaleString('en-IN')}</p>
                            </div>
                            <div className="space-x-2">
                              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                                View Details
                              </button>
                              {order.status === 'shipped' && (
                                <button className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors">
                                  Track Order
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                      {orders.length > 3 && (
                        <button
                          onClick={() => setActiveTab('orders-page')}
                          className="w-full py-3 text-yellow-600 hover:text-yellow-700 font-medium transition-colors"
                        >
                          View All Orders ({orders.length})
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'orders-page' && (
                <div className="-m-6">
                  <OrdersPage />
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">My Wishlist</h2>
                  <p className="text-gray-600 mb-4">
                    {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
                  </p>
                  {wishlistItems.length === 0 ? (
                    <div className="text-center py-8">
                      <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">No items in your wishlist yet</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {wishlistItems.slice(0, 6).map((item) => (
                        <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                          <img
                            src={item.images?.[0] || 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400'}
                            alt={item.name}
                            className="w-full h-32 object-cover rounded-lg mb-2"
                          />
                          <h4 className="font-medium text-gray-900">{item.name}</h4>
                          <p className="text-yellow-600 font-bold">₹{item.price}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'quick-login' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Login Management</h2>
                  
                  {/* Quick Login Toggle */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Enable Quick Login</h3>
                        <p className="text-sm text-gray-600">
                          Save your profile for faster checkout. Your information will be securely stored for quick authentication.
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={ProfileService.isQuickLoginEnabled()}
                          onChange={(e) => ProfileService.setQuickLoginEnabled(e.target.checked)}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>

                  {/* Saved Profiles */}
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Saved Profiles</h3>
                    
                    {(() => {
                      const savedProfiles = ProfileService.getSavedProfiles();
                      return savedProfiles.length === 0 ? (
                        <div className="text-center py-8">
                          <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-600 mb-2">No saved profiles yet</p>
                          <p className="text-sm text-gray-500">
                            Complete a purchase to automatically save your profile for quick login
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {savedProfiles.map((profile, index) => (
                            <div key={profile.email} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                    <span className="text-white font-semibold">
                                      {profile.fullName.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                  <div>
                                    <h4 className="font-medium text-gray-900">{profile.fullName}</h4>
                                    <p className="text-sm text-gray-600">{profile.email}</p>
                                    <p className="text-xs text-gray-500">
                                      Last used: {new Date(profile.lastUsed).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  {profile.email === user?.email && (
                                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                      Current
                                    </span>
                                  )}
                                  <button
                                    onClick={() => {
                                      ProfileService.deleteProfile(profile.email);
                                      // Force re-render
                                      setActiveTab('profile');
                                      setTimeout(() => setActiveTab('quick-login'), 100);
                                    }}
                                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Remove this profile"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                          
                          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-start space-x-2">
                              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                              <div>
                                <p className="text-yellow-800 text-sm font-medium">
                                  Profile Security
                                </p>
                                <p className="text-yellow-700 text-sm mt-1">
                                  Saved profiles are stored locally on this device. Remove profiles you no longer use or on shared devices.
                                </p>
                              </div>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => {
                              ProfileService.clearAllProfiles();
                              setActiveTab('profile');
                              setTimeout(() => setActiveTab('quick-login'), 100);
                            }}
                            className="w-full mt-4 py-2 px-4 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg transition-colors font-medium"
                          >
                            Clear All Saved Profiles
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
                    {isSavingSettings && (
                      <div className="flex items-center text-yellow-600">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600 mr-2"></div>
                        <span className="text-sm">Saving...</span>
                      </div>
                    )}
                  </div>
                  
                  {settingsMessage && (
                    <div className={`mb-6 p-4 rounded-lg ${
                      settingsMessage.includes('successfully') 
                        ? 'bg-green-50 border border-green-200 text-green-800'
                        : 'bg-red-50 border border-red-200 text-red-800'
                    }`}>
                      <p className="text-sm font-medium">{settingsMessage}</p>
                    </div>
                  )}
                  
                  <div className="space-y-6">
                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">Notifications</h3>
                      <div className="space-y-4">
                        <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors">
                          <input 
                            type="checkbox" 
                            checked={settings.notifications.emailOrders}
                            onChange={(e) => handleSettingChange('notifications', 'emailOrders', e.target.checked)}
                            className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500" 
                          />
                          <span className="ml-3 text-gray-700">Email notifications for orders</span>
                          {settings.notifications.emailOrders && (
                            <span className="ml-auto text-xs text-green-600 font-medium">Active</span>
                          )}
                        </label>
                        <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors">
                          <input 
                            type="checkbox" 
                            checked={settings.notifications.promotionalEmails}
                            onChange={(e) => handleSettingChange('notifications', 'promotionalEmails', e.target.checked)}
                            className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500" 
                          />
                          <span className="ml-3 text-gray-700">Promotional emails</span>
                          {settings.notifications.promotionalEmails && (
                            <span className="ml-auto text-xs text-green-600 font-medium">Active</span>
                          )}
                        </label>
                        <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors">
                          <input 
                            type="checkbox" 
                            checked={settings.notifications.smsNotifications}
                            onChange={(e) => handleSettingChange('notifications', 'smsNotifications', e.target.checked)}
                            className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500" 
                          />
                          <span className="ml-3 text-gray-700">SMS notifications</span>
                          {settings.notifications.smsNotifications && (
                            <span className="ml-auto text-xs text-green-600 font-medium">Active</span>
                          )}
                        </label>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">Privacy</h3>
                      <div className="space-y-4">
                        <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors">
                          <input 
                            type="checkbox" 
                            checked={settings.privacy.publicProfile}
                            onChange={(e) => handleSettingChange('privacy', 'publicProfile', e.target.checked)}
                            className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500" 
                          />
                          <span className="ml-3 text-gray-700">Make profile public</span>
                          {settings.privacy.publicProfile && (
                            <span className="ml-auto text-xs text-green-600 font-medium">Public</span>
                          )}
                        </label>
                        <label className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors">
                          <input 
                            type="checkbox" 
                            checked={settings.privacy.sharePurchaseHistory}
                            onChange={(e) => handleSettingChange('privacy', 'sharePurchaseHistory', e.target.checked)}
                            className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500" 
                          />
                          <span className="ml-3 text-gray-700">Share purchase history</span>
                          {settings.privacy.sharePurchaseHistory && (
                            <span className="ml-auto text-xs text-green-600 font-medium">Shared</span>
                          )}
                        </label>
                      </div>
                      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-blue-800 text-sm">
                          <strong>Privacy Note:</strong> Your personal information is always protected. These settings only affect how your profile appears to other users.
                        </p>
                      </div>
                    </div>

                    <div className="border border-red-200 rounded-lg p-6">
                      <h3 className="font-semibold text-red-900 mb-4">Danger Zone</h3>
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                        <p className="text-red-800 text-sm mb-2">
                          <strong>Warning:</strong> Account deletion is permanent and cannot be undone.
                        </p>
                        <p className="text-red-700 text-sm">
                          This will permanently delete:
                        </p>
                        <ul className="text-red-700 text-sm mt-1 ml-4 list-disc">
                          <li>Your profile and personal information</li>
                          <li>All order history and receipts</li>
                          <li>Your wishlist and preferences</li>
                          <li>Any stored payment methods</li>
                        </ul>
                      </div>
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleDeleteAccount}
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors font-medium flex items-center space-x-2"
                      >
                        <X className="w-4 h-4" />
                        <span>Delete Account Permanently</span>
                      </motion.button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;