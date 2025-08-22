import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { User } from '@shared/schema';
import { MockAuthService } from '../../utils/mockAuth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  isLoading: false,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      MockAuthService.logout();
    },
    updateAvatar: (state, action: PayloadAction<string | null>) => {
      if (state.user) {
        state.user.avatarUrl = action.payload;
      }
    },
  },
});

export const { setUser, setLoading, logout, updateAvatar } = authSlice.actions;
export default authSlice.reducer;