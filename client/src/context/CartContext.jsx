import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, isCustomer } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [itemCount, setItemCount] = useState(0);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || !isCustomer) return;
    try {
      setLoading(true);
      const { data } = await cartAPI.get();
      if (data.success) {
        setCart(data.data);
        setItemCount(data.data?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isCustomer]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (foodItemId, restaurantId) => {
    try {
      const { data } = await cartAPI.add({ foodItemId, restaurantId });
      if (data.success) {
        setCart(data.data);
        setItemCount(data.data?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0);
        toast.success('Added to cart!');
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to add to cart';
      if (msg.includes('different restaurant')) {
        const confirmed = window.confirm('Your cart has items from another restaurant. Clear cart and add this item?');
        if (confirmed) {
          await clearCart();
          return addToCart(foodItemId, restaurantId);
        }
      } else {
        toast.error(msg);
      }
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const { data } = await cartAPI.updateItem(itemId, { quantity });
      if (data.success) {
        setCart(data.data);
        setItemCount(data.data?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0);
      }
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await cartAPI.removeItem(itemId);
      if (data.success) {
        setCart(data.data);
        setItemCount(data.data?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0);
        toast.success('Item removed');
      }
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clear();
      setCart(null);
      setItemCount(0);
    } catch (error) {
      toast.error('Failed to clear cart');
    }
  };

  const applyCoupon = async (code) => {
    try {
      const { data } = await cartAPI.applyCoupon({ code });
      if (data.success) {
        setCart(data.data);
        toast.success('Coupon applied!');
        return true;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid coupon');
      return false;
    }
  };

  return (
    <CartContext.Provider value={{
      cart, loading, itemCount, addToCart, updateQuantity, removeItem, clearCart, applyCoupon, fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

