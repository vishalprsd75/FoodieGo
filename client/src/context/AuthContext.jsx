import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('foodiego_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(localStorage.getItem('foodiego_token'));
  const [loading, setLoading] = useState(false);

  const loadUser = useCallback(async () => {
    try {
      if (!token) {
        setLoading(false);
        return;
      }
      const { data } = await authAPI.getMe();
      if (data.success) {
        setUser(data.data);
        localStorage.setItem('foodiego_user', JSON.stringify(data.data));
      }
    } catch (error) {
      localStorage.removeItem('foodiego_token');
      localStorage.removeItem('foodiego_user');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    try {
      const { data } = await authAPI.login({ email, password });
      if (data.success) {
        localStorage.setItem('foodiego_token', data.token);
        localStorage.setItem('foodiego_user', JSON.stringify(data.data));
        setToken(data.token);
        setUser(data.data);
        toast.success(`Welcome back, ${data.data.name}!`);
        return data;
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed';
      toast.error(msg);
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const { data } = await authAPI.register(userData);
      if (data.success) {
        localStorage.setItem('foodiego_token', data.token);
        localStorage.setItem('foodiego_user', JSON.stringify(data.data));
        setToken(data.token);
        setUser(data.data);
        toast.success('Account created successfully!');
        return data;
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed';
      toast.error(msg);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('foodiego_token');
    localStorage.removeItem('foodiego_user');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateUser = (updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }));
    localStorage.setItem('foodiego_user', JSON.stringify({ ...user, ...updatedData }));
  };

  return (
    <AuthContext.Provider value={{
      user, token, loading, login, register, logout, updateUser, loadUser,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      isDelivery: user?.role === 'delivery',
      isCustomer: user?.role === 'customer',
    }}>
      {children}
    </AuthContext.Provider>
  );
};

