import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import { db } from '../firebase.js';
import { auth } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { collection, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PopupAd from '../components/PopupAd.jsx';

function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { cart, addToCart, loading: cartLoading } = useCart();
  const [user] = useAuthState(auth);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogOpening, setDialogOpening] = useState(false);
  const [addedProduct, setAddedProduct] = useState(null);
  const defaultSizes = ['XS', 'S', 'M', 'L', 'XL'];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, 'products'));
        const productList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          sizes: doc.data().sizes || defaultSizes,
        }));
        setProducts(productList);
        console.log('Shop - Fetched products:', productList);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const truncateDescription = (text, wordLimit = 5) => {
    const words = text.split(' ');
    if (words.length <= wordLimit) return text;
    return words.slice(0, wordLimit).join(' ') + '...';
  };

  const handleProductClick = (product) => {
    setSelectedProduct({ 
      ...product, 
      selectedSize: product.sizes[0],
      displayedImage: product.imageUrl
    });
    setIsClosing(false);
    setIsOpening(true);
    setTimeout(() => setIsOpening(false), 300);
  };

  const handleClosePopup = () => {
    setIsClosing(true);
    setTimeout(() => {
      setSelectedProduct(null);
      setIsClosing(false);
    }, 300);
  };

  const handleSizeChange = (size) => {
    setSelectedProduct((prev) => ({ ...prev, selectedSize: size }));
  };

  const handleImageChange = (image) => {
    setSelectedProduct((prev) => ({ ...prev, displayedImage: image }));
  };

  const handleAddToCart = async (product) => {
    const productWithSize = { ...product, selectedSize: product.selectedSize };
    const success = await addToCart(productWithSize);
    if (success) {
      setAddedProduct({ name: product.name, size: product.selectedSize });
      setOpenDialog(true);
      setDialogOpening(true);
      setTimeout(() => setDialogOpening(false), 300);
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setAddedProduct(null);
  };

  if (loading || cartLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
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
        animation: 'fadeIn 1s ease-in-out', // Add page load animation
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      {user && (
        <Box sx={{ textAlign: 'right', mb: 2 }}>
          <Button
            component={Link}
            to="/cart"
            variant="contained"
            size="medium"
            startIcon={<ShoppingCartIcon />}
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
            View Cart ({cart.reduce((total, item) => total + item.quantity, 0)})
          </Button>
        </Box>
      )}
      <Grid container spacing={2}>
        {products.map((product) => (
          <Grid item xs={6} sm={4} md={3} key={product.id}>
            <Card
              sx={{
                height: '300px',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 2,
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                background: '#fff',
              }}
            >
              <CardActionArea onClick={() => handleProductClick(product)}>
                <Box
                  sx={{
                    position: 'relative',
                    backgroundColor: '#e0e0e0',
                    borderTopLeftRadius: 2,
                    borderTopRightRadius: 2,
                    overflow: 'hidden',
                    height: '180px',
                  }}
                >
                  <CardMedia
                    component="img"
                    image={product.imageUrl}
                    alt={product.name}
                    sx={{ height: '100%', objectFit: 'cover', width: '100%' }}
                  />
                  {product.markPrice && product.price && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        background: '#F5516C',
                        color: '#fff',
                        borderRadius: '50%',
                        px: 2,
                        py: 0.5,
                        fontSize: '12px',
                      }}
                    >
                      Sale
                    </Box>
                  )}
                </Box>
                <CardContent
                  sx={{
                    flexGrow: 1,
                    p: 2,
                    textAlign: 'left',
                    background: '#fff',
                  }}
                >
                  <Typography
                    variant="h6"
                    fontSize="16px"
                    sx={{
                      fontWeight: 'bold',
                      color: '#4C43CD',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {product.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    fontSize="14px"
                    color="#757575"
                    sx={{
                      my: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {truncateDescription(product.description)}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {product.markPrice && product.price ? (
                      <>
                        <Typography
                          variant="body2"
                          fontSize="12px"
                          sx={{ textDecoration: 'line-through', color: 'gray' }}
                        >
                          Rs.{product.markPrice}
                        </Typography>
                        <Typography
                          variant="h6"
                          fontSize="16px"
                          sx={{ color: '#F5516C', fontWeight: 'bold' }}
                        >
                          Rs.{product.price}
                        </Typography>
                      </>
                    ) : (
                      <Typography
                        variant="h6"
                        fontSize="16px"
                        color="primary"
                        sx={{ fontWeight: 'bold' }}
                      >
                        Rs.{product.markPrice || product.price}
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Product Details Popup */}
      {selectedProduct && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            bgcolor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1300,
            opacity: isClosing ? 0 : isOpening ? 0 : 1,
            transition: 'opacity 0.3s ease-in-out',
            animation: isOpening ? 'fadeIn 0.3s ease-in-out forwards' : 'none',
            '@keyframes fadeIn': {
              from: { opacity: 0 },
              to: { opacity: 1 },
            },
          }}
          onClick={handleClosePopup}
        >
          <Box
            sx={{
              bgcolor: '#fff',
              borderRadius: 3,
              p: 3,
              maxWidth: '500px',
              width: '90%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
              position: 'relative',
              transform: isClosing ? 'scale(0.9)' : isOpening ? 'scale(0.9)' : 'scale(1)',
              opacity: isClosing ? 0 : isOpening ? 0 : 1,
              transition: 'transform 0.3s ease-in-out, opacity 0.3s ease-in-out',
              animation: isOpening ? 'scaleUp 0.3s ease-in-out forwards' : 'none',
              '@keyframes scaleUp': {
                from: { transform: 'scale(0.9)', opacity: 0 },
                to: { transform: 'scale(1)', opacity: 1 },
              },
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <CardMedia
              component="img"
              image={selectedProduct.displayedImage}
              alt={selectedProduct.name}
              sx={{
                height: { xs: 300, sm: 350 },
                objectFit: 'contain',
                mb: 2,
                borderRadius: 1,
              }}
            />
            <Box sx={{ display: 'flex', gap: 1, mb: 2, justifyContent: 'center' }}>
              <CardMedia
                component="img"
                image={selectedProduct.imageUrl}
                alt="First Image Preview"
                sx={{
                  width: 60,
                  height: 60,
                  objectFit: 'cover',
                  borderRadius: 1,
                  cursor: 'pointer',
                  border: selectedProduct.displayedImage === selectedProduct.imageUrl ? '2px solid #4C43CD' : 'none',
                }}
                onClick={() => handleImageChange(selectedProduct.imageUrl)}
              />
              {selectedProduct.imageUrl2 && (
                <CardMedia
                  component="img"
                  image={selectedProduct.imageUrl2}
                  alt="Second Image Preview"
                  sx={{
                    width: 60,
                    height: 60,
                    objectFit: 'cover',
                    borderRadius: 1,
                    cursor: 'pointer',
                    border: selectedProduct.displayedImage === selectedProduct.imageUrl2 ? '2px solid #4C43CD' : 'none',
                  }}
                  onClick={() => handleImageChange(selectedProduct.imageUrl2)}
                />
              )}
            </Box>
            <Typography
              variant="h5"
              gutterBottom
              sx={{ fontWeight: 'bold', color: '#4C43CD' }}
            >
              {selectedProduct.name}
            </Typography>
            <Typography
              variant="body1"
              paragraph
              sx={{ color: '#424242', lineHeight: 1.6 }}
            >
              {selectedProduct.description}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              {selectedProduct.markPrice && selectedProduct.price ? (
                <>
                  <Typography
                    variant="h6"
                    sx={{ color: '#F5516C', fontWeight: 'bold' }}
                  >
                    Rs.{selectedProduct.price}
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      color: 'gray',
                      textDecoration: 'line-through',
                      fontSize: '12px',
                    }}
                  >
                    Rs.{selectedProduct.markPrice}
                  </Typography>
                </>
              ) : (
                <Typography
                  variant="h6"
                  color="primary"
                  sx={{ fontWeight: 'bold' }}
                >
                  Rs.{selectedProduct.markPrice || selectedProduct.price}
                </Typography>
              )}
            </Box>
            <Typography
              variant="body1"
              sx={{ mb: 2, color: '#424242' }}
            >
              Color: {selectedProduct.color || 'N/A'}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
              {selectedProduct.sizes.map((size) => (
                <Button
                  key={size}
                  variant={selectedProduct.selectedSize === size ? 'contained' : 'outlined'}
                  onClick={() => handleSizeChange(size)}
                  sx={{
                    borderRadius: '20px',
                    minWidth: '40px',
                    px: 2,
                    background: selectedProduct.selectedSize === size ? '#4C43CD' : 'transparent',
                    color: selectedProduct.selectedSize === size ? '#fff' : '#4C43CD',
                    borderColor: '#4C43CD',
                    '&:hover': {
                      background: selectedProduct.selectedSize === size ? '#3b33a6' : 'rgba(76, 67, 205, 0.1)',
                      borderColor: '#3b33a6',
                    },
                  }}
                >
                  {size}
                </Button>
              ))}
            </Box>
            <Button
              variant="contained"
              fullWidth
              onClick={() => handleAddToCart(selectedProduct)}
              sx={{
                borderRadius: '25px',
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
              Add to Cart
            </Button>
            <Button
              variant="outlined"
              fullWidth
              onClick={handleClosePopup}
              sx={{
                mt: 1,
                borderRadius: '25px',
                py: 1.5,
                color: '#4C43CD',
                borderColor: '#4C43CD',
                textTransform: 'none',
                fontWeight: 'bold',
                '&:hover': {
                  backgroundColor: 'rgba(76, 67, 205, 0.1)',
                  borderColor: '#3b33a6',
                },
              }}
            >
              Close
            </Button>
          </Box>
        </Box>
      )}

      {/* Add to Cart Confirmation Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: 3,
            background: '#fff',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
            transform: dialogOpening ? 'translateY(-20px)' : 'translateY(0)',
            opacity: dialogOpening ? 0 : 1,
            transition: 'transform 0.3s ease-in-out, opacity 0.3s ease-in-out',
            animation: dialogOpening ? 'slideIn 0.3s ease-in-out forwards' : 'none',
            '@keyframes slideIn': {
              from: { transform: 'translateY(-20px)', opacity: 0 },
              to: { transform: 'translateY(0)', opacity: 1 },
            },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', color: '#4C43CD' }}>
          Added to Cart
        </DialogTitle>
        <DialogContent>
          <Typography>
            {addedProduct && `"${addedProduct.name}" (Size: ${addedProduct.size}) has been added to your cart.`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseDialog}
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
            }}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
      <PopupAd />
    </Container>
  );
}

export default Shop;