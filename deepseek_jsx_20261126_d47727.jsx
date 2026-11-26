// context/CartContext.js
"use client";
import { createContext, useContext, useState, useEffect } from 'react';
import { createCart } from '../lib/shopify';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartId, setCartId] = useState(null);
  const [checkoutUrl, setCheckoutUrl] = useState(null);

  useEffect(() => {
    const storedCartId = localStorage.getItem('shopify_cart_id');
    const storedCheckoutUrl = localStorage.getItem('shopify_checkout_url');
    
    if (storedCartId) {
      setCartId(storedCartId);
      setCheckoutUrl(storedCheckoutUrl);
    } else {
      initializeCart();
    }
  }, []);

  const initializeCart = async () => {
    const newCart = await createCart();
    if (newCart) {
      setCartId(newCart.id);
      setCheckoutUrl(newCart.checkoutUrl);
      localStorage.setItem('shopify_cart_id', newCart.id);
      localStorage.setItem('shopify_checkout_url', newCart.checkoutUrl);
    }
  };

  const updateCartData = (newCart) => {
    setCartId(newCart.id);
    setCheckoutUrl(newCart.checkoutUrl);
    localStorage.setItem('shopify_cart_id', newCart.id);
    localStorage.setItem('shopify_checkout_url', newCart.checkoutUrl);
  };

  return (
    <CartContext.Provider value={{ cartId, checkoutUrl, updateCartData }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);