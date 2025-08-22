import { AuthService } from './auth';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  avatar?: string;
  createdAt: Date;
  lastUsed: Date;
  isQuickLoginEnabled: boolean;
}

export class ProfileService {
  private static readonly PROFILES_KEY = 'user_profiles';
  private static readonly CURRENT_PROFILE_KEY = 'current_profile';
  private static readonly QUICK_LOGIN_KEY = 'quick_login_enabled';

  /**
   * Save user profile data from authentication
   */
  static async saveUserProfile(userData: any): Promise<UserProfile> {
    const profile: UserProfile = {
      id: userData.email || `user_${Date.now()}`,
      fullName: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      address: userData.address,
      city: userData.city,
      state: userData.state,
      pinCode: userData.pinCode,
      avatar: userData.avatar,
      createdAt: new Date(),
      lastUsed: new Date(),
      isQuickLoginEnabled: true
    };

    // Save to profiles list
    const profiles = this.getSavedProfiles();
    const existingIndex = profiles.findIndex(p => p.email === profile.email);
    
    if (existingIndex >= 0) {
      profiles[existingIndex] = { ...profiles[existingIndex], ...profile, lastUsed: new Date() };
    } else {
      profiles.push(profile);
    }
    
    // Keep only last 5 profiles
    profiles.sort((a, b) => new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime());
    const limitedProfiles = profiles.slice(0, 5);
    
    localStorage.setItem(this.PROFILES_KEY, JSON.stringify(limitedProfiles));
    
    // Set as current profile
    this.setCurrentProfile(profile);
    
    return profile;
  }

  /**
   * Get all saved user profiles
   */
  static getSavedProfiles(): UserProfile[] {
    try {
      const profiles = localStorage.getItem(this.PROFILES_KEY);
      return profiles ? JSON.parse(profiles) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get current active profile
   */
  static getCurrentProfile(): UserProfile | null {
    try {
      const profile = localStorage.getItem(this.CURRENT_PROFILE_KEY);
      return profile ? JSON.parse(profile) : null;
    } catch {
      return null;
    }
  }

  /**
   * Set current active profile
   */
  static setCurrentProfile(profile: UserProfile): void {
    localStorage.setItem(this.CURRENT_PROFILE_KEY, JSON.stringify(profile));
  }

  /**
   * Enable/disable quick login
   */
  static setQuickLoginEnabled(enabled: boolean): void {
    localStorage.setItem(this.QUICK_LOGIN_KEY, JSON.stringify(enabled));
  }

  /**
   * Check if quick login is enabled
   */
  static isQuickLoginEnabled(): boolean {
    try {
      const enabled = localStorage.getItem(this.QUICK_LOGIN_KEY);
      return enabled ? JSON.parse(enabled) : true; // Default to enabled
    } catch {
      return true;
    }
  }

  /**
   * Get profile by email
   */
  static getProfileByEmail(email: string): UserProfile | null {
    const profiles = this.getSavedProfiles();
    return profiles.find(p => p.email === email) || null;
  }

  /**
   * Delete a profile
   */
  static deleteProfile(email: string): void {
    const profiles = this.getSavedProfiles();
    const filtered = profiles.filter(p => p.email !== email);
    localStorage.setItem(this.PROFILES_KEY, JSON.stringify(filtered));
    
    // If current profile was deleted, clear it
    const current = this.getCurrentProfile();
    if (current && current.email === email) {
      localStorage.removeItem(this.CURRENT_PROFILE_KEY);
    }
  }

  /**
   * Update profile data
   */
  static updateProfile(email: string, updates: Partial<UserProfile>): UserProfile | null {
    const profiles = this.getSavedProfiles();
    const index = profiles.findIndex(p => p.email === email);
    
    if (index >= 0) {
      profiles[index] = { ...profiles[index], ...updates, lastUsed: new Date() };
      localStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));
      
      // Update current profile if it's the same user
      const current = this.getCurrentProfile();
      if (current && current.email === email) {
        this.setCurrentProfile(profiles[index]);
      }
      
      return profiles[index];
    }
    
    return null;
  }

  /**
   * Quick login with saved profile
   */
  static async quickLogin(profile: UserProfile): Promise<boolean> {
    try {
      // Update last used
      this.updateProfile(profile.email, { lastUsed: new Date() });
      
      // Set as current profile
      this.setCurrentProfile(profile);
      
      // Authenticate with AuthService (mock login)
      const authUser = {
        id: profile.id,
        email: profile.email,
        fullName: profile.fullName,
        phone: profile.phone,
        address: profile.address,
        avatar: profile.avatar,
        last_login: new Date().toISOString()
      };
      
      // Store in auth system
      localStorage.setItem('interoo_auth_user', JSON.stringify(authUser));
      
      return true;
    } catch (error) {
      console.error('Quick login failed:', error);
      return false;
    }
  }

  /**
   * Clear all profile data
   */
  static clearAllProfiles(): void {
    localStorage.removeItem(this.PROFILES_KEY);
    localStorage.removeItem(this.CURRENT_PROFILE_KEY);
    localStorage.removeItem(this.QUICK_LOGIN_KEY);
  }
}

export default ProfileService;