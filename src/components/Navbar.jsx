import { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import StoreIcon from '@mui/icons-material/Store';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { Link, useNavigate } from 'react-router-dom';
import { useUserRole } from '../hooks/useUserRole';
import { signOut, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { auth } from '../firebase';
import { useCart } from '../context/CartContext.jsx';

function Navbar() {
  const { user: initialUser, role: initialRole } = useUserRole();
  const [user, setUser] = useState(initialUser);
  const [role, setRole] = useState(initialRole);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { cart } = useCart();

  // Auto-login as guest when the app starts
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        signInAnonymously(auth)
          .catch((error) => console.error('Guest login error:', error));
      } else {
        setUser(currentUser);
        setRole(currentUser.isAnonymous ? 'guest' : initialRole);
      }
    });
    return () => unsubscribe();
  }, [initialRole]);

  // Calculate total number of items in the cart
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleLogout = () => {
    signOut(auth)
      .then(() => {
        // After logout, automatically sign in as guest
        signInAnonymously(auth)
          .then(() => {
            setUser(null);
            setRole('guest');
            navigate('/');
          })
          .catch((error) => console.error('Guest login error:', error));
      })
      .catch((error) => {
        console.error('Logout error:', error);
        alert('Logout failed: ' + error.message);
      });
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const navItems = [
    { name: 'Home', icon: <HomeIcon />, path: '/' },
    { name: 'Shop', icon: <StoreIcon />, path: '/shop' },
    { name: 'Contact', icon: <ContactMailIcon />, path: '/contact' },
    ...(user
      ? [
          {
            name: 'Cart',
            icon: (
              <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <ShoppingCartIcon />
                {cartItemCount > 0 && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -8,
                      right: -8,
                      backgroundColor: '#4C43CD',
                      color: '#fff',
                      borderRadius: '50%',
                      width: 20,
                      height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    {cartItemCount}
                  </Box>
                )}
              </Box>
            ),
            path: '/cart',
          },
        ]
      : []),
    ...(role === 'admin' ? [{ name: 'Admin', icon: <AdminPanelSettingsIcon />, path: '/admin' }] : []),
  ];

  const drawerContent = (
    <Box
      sx={{ width: 250, bgcolor: '#4C43CD', height: '100%', color: '#fff' }}
      role="presentation"
      onClick={handleDrawerToggle}
      onKeyDown={handleDrawerToggle}
    >
      <Typography variant="h6" sx={{ p: 2, fontWeight: 'bold', textAlign: 'center' }}>
                      Style World
      </Typography>
      <List>
        {navItems.map((item) => (
          <ListItem
            button
            component={Link}
            to={item.path}
            key={item.name}
            sx={{
              '&:hover': {
                backgroundColor: 'rgba(76, 67, 205, 0.1)',
              },
            }}
          >
            <ListItemIcon sx={{ color: '#fff' }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.name} />
          </ListItem>
        ))}
        <ListItem
          button
          component={Link}
          to={user && !user.isAnonymous ? '/' : '/login'}
          onClick={user && !user.isAnonymous ? handleLogout : undefined}
          sx={{
            '&:hover': {
              backgroundColor: 'rgba(76, 67, 205, 0.1)',
            },
          }}
        >
          <ListItemIcon sx={{ color: '#fff' }}>
            <PersonIcon />
          </ListItemIcon>
          <ListItemText primary={user && !user.isAnonymous ? 'Logout' : 'Login / Register'} />
        </ListItem>
      </List>
    </Box>
  );

  const getWelcomeMessage = () => {
    if (!user) return 'Welcome Guest';
    if (user.isAnonymous) return 'Welcome Guest';
    if (user.providerData.some((provider) => provider.providerId === 'google.com')) {
      return `Welcome ${user.displayName || 'Google User'}`;
    }
    return `Welcome ${user.displayName || user.email.split('@')[0] || 'User'}`;
  };

  return (
    <AppBar position="fixed" sx={{ bgcolor: '#4C43CD', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}>
      <Toolbar>
        <Box
          component={Link}
          to="/"
          sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit', flexGrow: 1 }}
        >
          <img
            src="./logo.png"
            alt="Style World Logo"
            style={{ width: 40, height: 40, marginRight: 8, borderRadius: '50%' }}
          />
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#fff' }}>
              Style World
            </Typography>
            <Typography variant="body2" sx={{ color: '#fff', mt: -0.5 }}>
              {getWelcomeMessage()}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 2 }}>
          {navItems.map((item) => (
            <Button
              key={item.name}
              component={Link}
              to={item.path}
              sx={{
                color: '#fff',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: 'rgba(76, 67, 205, 0.1)',
                },
              }}
              startIcon={item.icon}
            >
              {item.name}
            </Button>
          ))}
          <Button
            component={Link}
            to={user && !user.isAnonymous ? '/' : '/login'}
            onClick={user && !user.isAnonymous ? handleLogout : undefined}
            variant="outlined"
            sx={{
              color: '#fff',
              borderColor: '#fff',
              textTransform: 'none',
              borderRadius: '25px',
              px: 3,
              py: 1,
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: 'rgba(76, 67, 205, 0.1)',
                borderColor: '#fff',
              },
            }}
            startIcon={<PersonIcon />}
          >
            {user && !user.isAnonymous ? 'Logout' : 'Login / Register'}
          </Button>
        </Box>

        <IconButton
          color="inherit"
          edge="end"
          onClick={handleDrawerToggle}
          sx={{ display: { sm: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        <Drawer
          anchor="right"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          sx={{ '& .MuiDrawer-paper': { bgcolor: '#4C43CD' } }}
        >
          {drawerContent}
        </Drawer>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;