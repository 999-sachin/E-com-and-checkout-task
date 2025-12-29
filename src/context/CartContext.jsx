import { createContext, useContext, useReducer, useEffect, useMemo } from 'react';

const CartContext = createContext();

// Cart actions
const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  APPLY_COUPON: 'APPLY_COUPON',
  REMOVE_COUPON: 'REMOVE_COUPON',
};

// Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      
      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
        };
      }
      
      return {
        ...state,
        items: [...state.items, action.payload],
      };
    }
    
    case CART_ACTIONS.REMOVE_ITEM:
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
      };
    
    case CART_ACTIONS.UPDATE_QUANTITY:
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: Math.max(1, action.payload.quantity) }
            : item
        ),
      };
    
    case CART_ACTIONS.CLEAR_CART:
      return {
        ...state,
        items: [],
        couponCode: null,
        discount: 0,
      };
    
    case CART_ACTIONS.APPLY_COUPON:
      return {
        ...state,
        couponCode: action.payload.code,
        discount: action.payload.discount,
      };
    
    case CART_ACTIONS.REMOVE_COUPON:
      return {
        ...state,
        couponCode: null,
        discount: 0,
      };
    
    default:
      return state;
  }
};

// Initial state
const getInitialState = () => {
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    try {
      const parsed = JSON.parse(savedCart);
      // Ensure items is always an array
      return {
        items: Array.isArray(parsed.items) ? parsed.items : [],
        couponCode: parsed.couponCode || null,
        discount: parsed.discount || 0,
      };
    } catch (error) {
      console.error('Error parsing saved cart:', error);
    }
  }
  return {
    items: [],
    couponCode: null,
    discount: 0,
  };
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, getInitialState());

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state));
  }, [state]);

  // Calculate cart totals using useMemo
  const cartTotals = useMemo(() => {
    const items = state.items || [];
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    
    const taxRate = 0.1; // 10% tax
    const tax = subtotal * taxRate;
    
    const discountAmount = state.discount || 0;
    const total = subtotal + tax - discountAmount;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      discount: Number(discountAmount.toFixed(2)),
      total: Number(total.toFixed(2)),
    };
  }, [state.items, state.discount]);

  const addItem = (product, quantity = 1) => {
    dispatch({
      type: CART_ACTIONS.ADD_ITEM,
      payload: {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity,
      },
    });
  };

  const removeItem = (id) => {
    dispatch({ type: CART_ACTIONS.REMOVE_ITEM, payload: id });
  };

  const updateQuantity = (id, quantity) => {
    dispatch({
      type: CART_ACTIONS.UPDATE_QUANTITY,
      payload: { id, quantity },
    });
  };

  const clearCart = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
  };

  const applyCoupon = (code) => {
    // Simple coupon validation - in real app, this would be an API call
    const coupons = {
      SAVE10: { code: 'SAVE10', discount: 10 },
      SAVE20: { code: 'SAVE20', discount: 20 },
      WELCOME: { code: 'WELCOME', discount: 15 },
    };
    
    const coupon = coupons[code.toUpperCase()];
    if (coupon) {
      dispatch({
        type: CART_ACTIONS.APPLY_COUPON,
        payload: coupon,
      });
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    dispatch({ type: CART_ACTIONS.REMOVE_COUPON });
  };

  const value = {
    items: state.items,
    couponCode: state.couponCode,
    cartTotals,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    applyCoupon,
    removeCoupon,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

