import React, { createContext, useContext, useReducer, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

// Initial state
const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  isLoading: true,
};

// Action types
const AUTH_SUCCESS = 'AUTH_SUCCESS';
const AUTH_FAILURE = 'AUTH_FAILURE';
const LOGOUT = 'LOGOUT';
const SET_LOADING = 'SET_LOADING';
const UPDATE_USER = 'UPDATE_USER';

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_SUCCESS:
      return {
        ...state,
        isAuthenticated: true,
        isLoading: false,
        user: action.payload.user,
        token: action.payload.token,
      };
    case AUTH_FAILURE:
      return {
        ...state,
        isAuthenticated: false,
        isLoading: false,
        user: null,
        token: null,
      };
    case LOGOUT:
      return {
        ...state,
        isAuthenticated: false,
        isLoading: false,
        user: null,
        token: null,
      };
    case SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    case UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Set token in API headers
  useEffect(() => {
    if (state.token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
      localStorage.setItem('token', state.token);
    } else {
      delete api.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
    }
  }, [state.token]);

  // Load user on app start
  useEffect(() => {
    const loadUser = async () => {
      if (state.token) {
        try {
          const response = await api.get('/auth/me');
          dispatch({
            type: AUTH_SUCCESS,
            payload: {
              user: response.data.data.user,
              token: state.token,
            },
          });
        } catch (error) {
          dispatch({ type: AUTH_FAILURE });
          localStorage.removeItem('token');
        }
      } else {
        dispatch({ type: SET_LOADING, payload: false });
      }
    };

    loadUser();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      dispatch({ type: SET_LOADING, payload: true });
      const response = await api.post('/auth/login', credentials);
      
      dispatch({
        type: AUTH_SUCCESS,
        payload: response.data.data,
      });

      toast.success('تم تسجيل الدخول بنجاح');
      return response.data;
    } catch (error) {
      dispatch({ type: AUTH_FAILURE });
      const message = error.response?.data?.message || 'فشل تسجيل الدخول';
      toast.error(message);
      throw error;
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      dispatch({ type: SET_LOADING, payload: true });
      const response = await api.post('/auth/register', userData);
      
      dispatch({
        type: AUTH_SUCCESS,
        payload: response.data.data,
      });

      toast.success('تم إنشاء الحساب بنجاح');
      return response.data;
    } catch (error) {
      dispatch({ type: AUTH_FAILURE });
      const message = error.response?.data?.message || 'فشل إنشاء الحساب';
      toast.error(message);
      throw error;
    }
  };

  // Logout function
  const logout = () => {
    dispatch({ type: LOGOUT });
    toast.success('تم تسجيل الخروج');
  };

  // Update user profile
  const updateUser = async (userData) => {
    try {
      const response = await api.put('/auth/profile', userData);
      dispatch({
        type: UPDATE_USER,
        payload: response.data.data.user,
      });
      toast.success('تم تحديث الملف الشخصي');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'فشل تحديث الملف الشخصي';
      toast.error(message);
      throw error;
    }
  };

  // Change password
  const changePassword = async (passwordData) => {
    try {
      await api.post('/auth/change-password', passwordData);
      toast.success('تم تغيير كلمة المرور بنجاح');
    } catch (error) {
      const message = error.response?.data?.message || 'فشل تغيير كلمة المرور';
      toast.error(message);
      throw error;
    }
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateUser,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
