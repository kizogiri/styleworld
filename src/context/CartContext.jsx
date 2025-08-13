import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { collection, doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previousAuthState, setPreviousAuthState] = useState(null);

  // Load cart from appropriate source based on auth state
  useEffect(() => {
    let unsubscribe;

    const loadCart = async () => {
      // If user is logged in
      if (auth.currentUser && !auth.currentUser.isAnonymous) {
        try {
          const cartRef = doc(db, 'carts', auth.currentUser.uid);
          
          // Set up real-time listener for authenticated users
          unsubscribe = onSnapshot(cartRef, (doc) => {
            if (doc.exists()) {
              setCart(doc.data().items || []);
            } else {
              setCart([]);
            }
            setLoading(false);
          });

          // Check if this is a transition from guest to logged in
          if (!previousAuthState && auth.currentUser) {
            const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
            if (guestCart.length > 0) {
              // Get existing user cart
              const cartDoc = await getDoc(cartRef);
              const existingCart = cartDoc.exists() ? cartDoc.data().items || [] : [];
              
              // Merge guest cart with user cart
              const mergedCart = [...existingCart];
              guestCart.forEach(guestItem => {
                const existingItemIndex = mergedCart.findIndex(
                  item => item.id === guestItem.id && item.selectedSize === guestItem.selectedSize
                );
                
                if (existingItemIndex !== -1) {
                  mergedCart[existingItemIndex].quantity += guestItem.quantity;
                } else {
                  mergedCart.push(guestItem);
                }
              });

              // Save merged cart to database
              await setDoc(cartRef, { items: mergedCart });
              setCart(mergedCart);
              
              // Clear guest cart from localStorage
              localStorage.removeItem('guestCart');
            }
          }
        } catch (error) {
          console.error('Error loading cart:', error);
          setCart([]);
        }
      } 
      // If user is guest or not logged in
      else {
        // Load guest cart from localStorage
        const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        setCart(guestCart);
        setLoading(false);
      }
    };

    loadCart();
    setPreviousAuthState(auth.currentUser);

    // Cleanup subscription on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [auth.currentUser]);

  // Save guest cart to localStorage whenever it changes
  useEffect(() => {
    if ((!auth.currentUser || auth.currentUser.isAnonymous) && !loading) {
      localStorage.setItem('guestCart', JSON.stringify(cart));
    }
  }, [cart, loading, auth.currentUser]);

  const addToCart = async (product) => {
    // If user is logged in (not anonymous)
    if (auth.currentUser && !auth.currentUser.isAnonymous) {
      try {
        const cartRef = doc(db, 'carts', auth.currentUser.uid);
        const cartDoc = await getDoc(cartRef);
        let currentCart = [];

        if (cartDoc.exists()) {
          currentCart = cartDoc.data().items || [];
        }

        const existingItemIndex = currentCart.findIndex(
          (item) => item.id === product.id && item.selectedSize === product.selectedSize
        );

        if (existingItemIndex !== -1) {
          currentCart[existingItemIndex].quantity += 1;
        } else {
          currentCart.push({ ...product, quantity: 1 });
        }

        await setDoc(cartRef, { items: currentCart });
        return true;
      } catch (error) {
        console.error('Error adding to cart:', error);
        return false;
      }
    } 
    // If user is guest or not logged in
    else {
      const existingItemIndex = cart.findIndex(
        (item) => item.id === product.id && item.selectedSize === product.selectedSize
      );

      if (existingItemIndex !== -1) {
        const newCart = cart.map((item, index) =>
          index === existingItemIndex ? { ...item, quantity: item.quantity + 1 } : item
        );
        setCart(newCart);
      } else {
        setCart([...cart, { ...product, quantity: 1 }]);
      }
      return true;
    }
  };

  const removeFromCart = async (productId, size) => {
    // If user is logged in (not anonymous)
    if (auth.currentUser && !auth.currentUser.isAnonymous) {
      try {
        const cartRef = doc(db, 'carts', auth.currentUser.uid);
        const cartDoc = await getDoc(cartRef);
        
        if (cartDoc.exists()) {
          const currentCart = cartDoc.data().items || [];
          const updatedCart = currentCart.filter(
            (item) => !(item.id === productId && item.selectedSize === size)
          );
          await setDoc(cartRef, { items: updatedCart });
        }
      } catch (error) {
        console.error('Error removing from cart:', error);
      }
    } 
    // If user is guest or not logged in
    else {
      const updatedCart = cart.filter(
        (item) => !(item.id === productId && item.selectedSize === size)
      );
      setCart(updatedCart);
    }
  };

  const updateQuantity = async (productId, size, newQuantity) => {
    // If user is logged in (not anonymous)
    if (auth.currentUser && !auth.currentUser.isAnonymous) {
      try {
        const cartRef = doc(db, 'carts', auth.currentUser.uid);
        const cartDoc = await getDoc(cartRef);
        
        if (cartDoc.exists()) {
          const currentCart = cartDoc.data().items || [];
          const updatedCart = currentCart.map((item) =>
            item.id === productId && item.selectedSize === size
              ? { ...item, quantity: Math.max(1, newQuantity) }
              : item
          );
          await setDoc(cartRef, { items: updatedCart });
        }
      } catch (error) {
        console.error('Error updating quantity:', error);
      }
    } 
    // If user is guest or not logged in
    else {
      const updatedCart = cart.map((item) =>
        item.id === productId && item.selectedSize === size
          ? { ...item, quantity: Math.max(1, newQuantity) }
          : item
      );
      setCart(updatedCart);
    }
  };

  const clearCart = async () => {
    // If user is logged in (not anonymous)
    if (auth.currentUser && !auth.currentUser.isAnonymous) {
      try {
        const cartRef = doc(db, 'carts', auth.currentUser.uid);
        await setDoc(cartRef, { items: [] });
      } catch (error) {
        console.error('Error clearing cart:', error);
      }
    } 
    // If user is guest or not logged in
    else {
      setCart([]);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}