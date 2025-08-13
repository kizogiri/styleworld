import { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Box,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { useCart } from '../context/CartContext.jsx';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';

function Cart() {
  const { cart, removeFromCart, updateQuantity, loading } = useCart();
  const [openCheckout, setOpenCheckout] = useState(false);
  const [formData, setFormData] = useState({ name: '', address: '', phone: '', email: '' });
  const [user, authLoading] = useAuthState(auth);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRemove = (itemId, size) => {
    removeFromCart(itemId, size);
  };

  const handleQuantityChange = (itemId, size, delta) => {
    const item = cart.find((item) => item.id === itemId && item.selectedSize === size);
    if (item) {
      updateQuantity(itemId, size, item.quantity + delta);
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharge = cart.reduce((sum, item) => sum + item.quantity * 150, 0);
  const totalAmount = (subtotal + deliveryCharge).toFixed(2);

  const handleOpenCheckout = () => {
    if (!user) {
      alert('Please log in to proceed with checkout.');
      return;
    }
    setOpenCheckout(true);
  };

  const handleCloseCheckout = () => {
    setOpenCheckout(false);
    setFormData({ name: '', address: '', phone: '', email: '' });
    setIsSubmitting(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!user) {
      alert('Please log in to submit your order.');
      return;
    }

    setIsSubmitting(true);

    const orderData = {
      ...formData,
      userId: user.uid,
      cart: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        imageUrl: item.imageUrl,
      })),
      subtotal: subtotal.toFixed(2),
      deliveryCharge: deliveryCharge.toFixed(2),
      totalAmount,
      createdAt: serverTimestamp(),
      status: 'pending',
    };

    try {
      const orderRef = await addDoc(collection(db, 'orders'), orderData);
      console.log('Order stored in Firestore:', orderRef.id);

      const response = await fetch('https://server-trendx-email.vercel.app/send-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) throw new Error('Failed to send email confirmation');

      const result = await response.json();
      console.log('Server response:', result);

      handleCloseCheckout();
      removeFromCart(cart[0].id, cart[0].selectedSize);
      alert('Order placed successfully! Confirmation sent.');
    } catch (error) {
      console.error('Error processing order:', error);
      alert('Error processing your order. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 2, mb: 2, pt: '64px', textAlign: 'center' }}>
        <Typography variant="h5" sx={{ color: '#4C43CD', fontWeight: 'bold' }}>
          Loading...
        </Typography>
      </Container>
    );
  }

  if (!user || cart.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ mt: 10, mb: 2, pt: '64px', textAlign: 'center' }}>
        <ShoppingCartIcon
          sx={{
            fontSize: 120,
            color: 'grey.400',
            mb: 2,
          }}
        />
        <Typography variant="h5" sx={{ color: '#4C43CD', fontWeight: 'bold' }}>
          Your cart is empty.
        </Typography>
        <Typography variant="body1" sx={{ mt: 1, color: '#757575' }}>
          {!user ? 'Please log in to add items to your cart.' : 'Add some items to get started!'}
        </Typography>
      </Container>
    );
  }

  return (
    <Container
      maxWidth="lg"
      sx={{
        mt: 2,
        mb: 2,
        pt: '64px',
        background: '#fff',
        animation: 'fadeIn 1s ease-in-out',
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 'bold', color: '#4C43CD' }}>
        Your Cart
      </Typography>
      <Typography
        variant="body2"
        align="center"
        sx={{
          color: '#4C43CD',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
        }}
      >
        <LocalShippingIcon sx={{ fontSize: 20 }} />
        Payment on Delivery Available
      </Typography>
      <Grid container spacing={2}>
        {cart.map((item) => (
          <Grid item xs={12} sm={12} md={12} key={`${item.id}-${item.selectedSize}`}>
            <Card
              sx={{
                display: 'flex',
                alignItems: 'center',
                p: 1,
                borderRadius: 2,
                background: '#fff',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
              }}
            >
              <CardMedia
                component="img"
                image={item.imageUrl}
                alt={item.name}
                sx={{ width: 100, height: 100, objectFit: 'contain', borderRadius: 1 }}
              />
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#4C43CD' }}>
                  {item.name}
                </Typography>
                <Typography variant="body2" color="#757575">
                  Size: {item.selectedSize}
                </Typography>
                <Typography variant="body1" sx={{ color: '#4C43CD', fontWeight: 'bold' }}>
                  Rs.{item.price}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  <Button
                    size="small"
                    onClick={() => handleQuantityChange(item.id, item.selectedSize, -1)}
                    sx={{
                      minWidth: '30px',
                      borderRadius: '50%',
                      color: '#4C43CD',
                      '&:hover': { backgroundColor: 'rgba(76, 67, 205, 0.1)' },
                    }}
                  >
                    -
                  </Button>
                  <Typography sx={{ mx: 2 }}>{item.quantity}</Typography>
                  <Button
                    size="small"
                    onClick={() => handleQuantityChange(item.id, item.selectedSize, 1)}
                    sx={{
                      minWidth: '30px',
                      borderRadius: '50%',
                      color: '#4C43CD',
                      '&:hover': { backgroundColor: 'rgba(76, 67, 205, 0.1)' },
                    }}
                  >
                    +
                  </Button>
                </Box>
              </CardContent>
              <IconButton
                color="error"
                onClick={() => handleRemove(item.id, item.selectedSize)}
                sx={{ ml: 1 }}
              >
                <DeleteIcon />
              </IconButton>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Box sx={{ mt: 4, textAlign: 'right' }}>
        <Typography variant="body1" sx={{ color: '#424242' }} gutterBottom>
          Subtotal: Rs.{subtotal.toFixed(2)}
        </Typography>
        <Typography variant="body1" sx={{ color: '#424242' }} gutterBottom>
          Delivery Charge: Rs.{deliveryCharge.toFixed(2)}
        </Typography>
        <Typography variant="h6" sx={{ color: '#4C43CD', fontWeight: 'bold' }} gutterBottom>
          Total: Rs.{totalAmount}
        </Typography>
        <Button
          variant="contained"
          onClick={handleOpenCheckout}
          sx={{
            borderRadius: '25px',
            px: 3,
            py: 1.5,
            background: '#4C43CD',
            color: '#fff',
            fontWeight: 'bold',
            textTransform: 'none',
            '&:hover': {
              background: '#3b33a6',
            },
          }}
        >
          Order Now
        </Button>
      </Box>

      <Dialog
        open={openCheckout}
        onClose={handleCloseCheckout}
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: 3,
            background: '#fff',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
            animation: 'scaleIn 0.3s ease-in-out',
            '@keyframes scaleIn': {
              from: { transform: 'scale(0.8)', opacity: 0 },
              to: { transform: 'scale(1)', opacity: 1 },
            },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: '#4C43CD', textAlign: 'center' }}>
          Checkout
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="name"
            label="Full Name"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.name}
            onChange={handleFormChange}
            required
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                '&:hover fieldset': {
                  borderColor: '#4C43CD',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4C43CD',
                },
              },
            }}
          />
          <TextField
            margin="dense"
            name="address"
            label="Address"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.address}
            onChange={handleFormChange}
            required
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                '&:hover fieldset': {
                  borderColor: '#4C43CD',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4C43CD',
                },
              },
            }}
          />
          <TextField
            margin="dense"
            name="phone"
            label="Phone Number"
            type="tel"
            fullWidth
            variant="outlined"
            value={formData.phone}
            onChange={handleFormChange}
            required
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                '&:hover fieldset': {
                  borderColor: '#4C43CD',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4C43CD',
                },
              },
            }}
          />
          <TextField
            margin="dense"
            name="email"
            label="Email (optional)"
            type="email"
            fullWidth
            variant="outlined"
            value={formData.email}
            onChange={handleFormChange}
            placeholder="your@email.com"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                '&:hover fieldset': {
                  borderColor: '#4C43CD',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4C43CD',
                },
              },
            }}
          />
        </DialogContent>
        <DialogActions>
          {isSubmitting ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <>
              <Button
                onClick={handleCloseCheckout}
                sx={{
                  borderRadius: '25px',
                  px: 3,
                  py: 1,
                  color: '#4C43CD',
                  borderColor: '#4C43CD',
                  textTransform: 'none',
                  fontWeight: 'bold',
                  '&:hover': {
                    backgroundColor: 'rgba(76, 67, 205, 0.1)',
                    borderColor: '#3b33a6',
                  },
                }}
                variant="outlined"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!formData.name || !formData.address || !formData.phone || isSubmitting}
                sx={{
                  borderRadius: '25px',
                  px: 3,
                  py: 1,
                  background: '#4C43CD',
                  color: '#fff',
                  fontWeight: 'bold',
                  textTransform: 'none',
                  '&:hover': {
                    background: '#3b33a6',
                  },
                  '&:disabled': {
                    background: '#a9a9a9',
                  },
                }}
              >
                Submit
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Cart;