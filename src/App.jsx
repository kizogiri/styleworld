import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from './firebase';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Hero from './pages/Hero';
import Shop from './pages/Shop.jsx';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Cart from './components/Cart';
import Navbar from './components/Navbar';
import { useUserRole } from './hooks/useUserRole';
import { CartProvider } from './context/CartContext.jsx';

function App() {
  const [user] = useAuthState(auth);
  const { role } = useUserRole();

  return (
    <CartProvider>
      <HashRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Hero />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          {role === 'admin' && <Route path="/admin" element={<Admin />} />}
          <Route path="/cart" element={<Cart />} />
          <Route path="/*" element={<div>404 - Page Not Found</div>} />
        </Routes>
        
      </HashRouter>
    </CartProvider>
  );
}

export default App;