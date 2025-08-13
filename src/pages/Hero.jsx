import { useState, useEffect, useRef } from 'react';
import {
  Container,
  Typography,
  Button,
  Box,
  CardMedia,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  CircularProgress,
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../firebase';
import { signInAnonymously, signOut } from 'firebase/auth';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { useInView } from 'react-intersection-observer';
import StarIcon from '@mui/icons-material/Star';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import StoreIcon from '@mui/icons-material/Store';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import Testimony from '../components/Testimony';

function Hero() {
  const [user, loading] = useAuthState(auth);
  const [latestProducts, setLatestProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const navigate = useNavigate();
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollContainerRef = useRef(null);

  // Auto-login as guest when the app starts
  useEffect(() => {
    if (!user && !loading) {
      signInAnonymously(auth)
        .catch((error) => console.error('Guest login error:', error));
    }
  }, [user, loading]);

  const heroImageUrl = 'https://images.unsplash.com/photo-1607454317633-a30150d568a2?q=80&w=3087&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'; // Replace with your actual hero image path
  const bannerImageUrl1 =
    'https://images.unsplash.com/photo-1701769454078-2ba2f3788bc2?q=80&w=2733&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D';
  const logoImageUrl = './logo.png'; // Replace with your actual logo image path
  const { ref: heroRef, inView: heroInView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const { ref: welcomeRef, inView: welcomeInView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const { ref: bannerRef1, inView: bannerInView1 } = useInView({ triggerOnce: true, threshold: 0.1 });
  const { ref: bannerRef2, inView: bannerInView2 } = useInView({ triggerOnce: true, threshold: 0.1 });

  useEffect(() => {
    const fetchLatestProducts = async () => {
      try {
        setProductsLoading(true);
        const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(5));
        const querySnapshot = await getDocs(q);
        const productList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setLatestProducts(productList);
      } catch (error) {
        console.error('Error fetching latest products:', error);
      } finally {
        setProductsLoading(false);
      }
    };
    fetchLatestProducts();
  }, []);

  const handleGuestLogin = () => {
    if (!user) {
      signInAnonymously(auth)
        .then(() => navigate('/shop'))
        .catch((error) => console.error('Guest login error:', error));
    } else {
      navigate('/shop');
    }
  };

  const handleLogout = () => {
    signOut(auth)
      .then(() => {
        // After logout, automatically sign in as guest
        signInAnonymously(auth)
          .then(() => navigate('/'))
          .catch((error) => console.error('Guest login error:', error));
      })
      .catch((error) => console.error('Logout error:', error));
  };

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollLeft = container.scrollLeft;
      const scrollWidth = container.scrollWidth - container.clientWidth;
      const progress = (scrollLeft / scrollWidth) * 100;
      setScrollProgress(progress);
    }
  };

  if (loading || productsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ background: '#fff', minHeight: '100vh', mt: 7 }}>
      {/* Hero Section */}
      <Box
        ref={heroRef}
        sx={{
          minHeight: '70vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: 'rgba(91, 91, 201, 0.1)',
          backdropFilter: 'blur(5px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
          opacity: heroInView ? 1 : 0,
          transform: heroInView ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out',
        }}
      >
        {!imageLoaded && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: '#f0f0f0',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <CircularProgress />
          </Box>
        )}
        <CardMedia
          component="img"
          image={heroImageUrl}
          alt="Hero Background"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: -1,
            filter: 'brightness(0.7)',
            opacity: imageLoaded ? 1 : 0,
            transition: 'opacity 0.5s ease-in-out',
          }}
          onLoad={() => setImageLoaded(true)}
        />
        <Container maxWidth="sm" sx={{ textAlign: 'center', zIndex: 1 }}>
          <Typography
            variant="h2"
            component="h1"
            gutterBottom
            sx={{ color: '#fff', fontWeight: 'bold', textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}
          >
            Welcome to Style World
          </Typography>
          <Typography
            variant="h5"
            gutterBottom
            sx={{ color: '#fff', textShadow: '1px 1px 4px rgba(0,0,0,0.5)' }}
          >
            Discover the latest trends in fashion
          </Typography>
          <Box sx={{ mt: 4 }}>
            {user && !user.isAnonymous ? (
              <>
                <Button
                  variant="contained"
                  size="large"
                  component={Link}
                  to="/shop"
                  sx={{
                    borderRadius: '25px',
                    px: 4,
                    mb: 1,
                    py: 1.5,
                    background: '#4C43CD',
                    color: '#fff',
                    fontWeight: 'bold',
                    textTransform: 'none',
                    '&:hover': { background: '#3b33a6' },
                  }}
                >
                  Continue Shopping
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={handleLogout}
                  sx={{
                    ml: 2,
                    borderRadius: '25px',
                    px: 4,
                    py: 1.5,
                    color: '#fff',
                    borderColor: '#fff',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="contained"
                  size="large"
                  component={Link}
                  to="/login"
                  sx={{
                    borderRadius: '25px',
                    px: 4,
                    mb: 1,
                    py: 1.5,
                    background: '#4C43CD',
                    color: '#fff',
                    fontWeight: 'bold',
                    textTransform: 'none',
                    '&:hover': { background: '#3b33a6' },
                  }}
                >
                  Login / Register
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={handleGuestLogin}
                  sx={{
                    ml: 2,
                    borderRadius: '25px',
                    px: 4,
                    py: 1.5,
                    color: '#fff',
                    borderColor: '#fff',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
                  }}
                >
                  Continue as Guest
                </Button>
              </>
            )}
          </Box>
        </Container>
        <CardMedia
          component="img"
          image={logoImageUrl}
          alt="Style World Logo"
          sx={{
            position: 'absolute',
            bottom: 20,
            right: 20,
            width: 80,
            height: 80,
            objectFit: 'contain',
            borderRadius: 50,
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
            zIndex: 1,
          }}
        />
      </Box>

      {/* Welcome Message Card */}
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Card
          ref={welcomeRef}
          sx={{
            p: 3,
            borderRadius: 3,
            background: '#fff5e6',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            opacity: welcomeInView ? 1 : 0,
            transform: welcomeInView ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out',
          }}
        >
          <CardContent>
            <Typography
              variant="h4"
              gutterBottom
              align="center"
              sx={{ color: '#4C43CD', fontWeight: 'bold' }}
            >
              Welcome to Style World
            </Typography>
            <Typography
              variant="body1"
              paragraph
              align="center"
              sx={{ color: '#424242', fontSize: '1.1rem', lineHeight: 1.6 }}
            >
              Step into a world of style and elegance. At Style World, we bring you the best in fashion with unbeatable quality and speed.
            </Typography>
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Button variant="contained" startIcon={<StarIcon />} sx={{ backgroundColor: '#4C43CD', color: '#fff', borderRadius: '25px', px: 3 }}>
                Trending Designs
              </Button>
              <Button variant="contained" startIcon={<CheckCircleIcon />} sx={{ backgroundColor: '#4C43CD', color: '#fff', borderRadius: '25px', px: 3 }}>
                Quality Guaranteed
              </Button>
              <Button variant="contained" startIcon={<LocalShippingIcon />} sx={{ backgroundColor: '#4C43CD', color: '#fff', borderRadius: '25px', px: 3 }}>
                Fast Shipping
              </Button>
              <Button variant="contained" startIcon={<AttachMoneyIcon />} sx={{ backgroundColor: '#4C43CD', color: '#fff', borderRadius: '25px', px: 3 }}>
                Payment on Delivery
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>

      {/* Banner Section (Two Cards) */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card
              ref={bannerRef1}
              sx={{
                position: 'relative',
                height: '30vh',
                overflow: 'hidden',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                opacity: bannerInView1 ? 1 : 0,
                transform: bannerInView1 ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out',
              }}
            >
              <CardMedia
                component="img"
                image={bannerImageUrl1}
                alt="Banner 1"
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: 'brightness(0.6)',
                }}
              />
              <Typography
                variant="h4"
                sx={{
                  color: '#fff',
                  fontWeight: 'bold',
                  textShadow: '2px 2px 8px rgba(0,0,0,0.5)',
                  textAlign: 'center',
                  zIndex: 1,
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                Shop the New Season Now!
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card
              ref={bannerRef2}
              sx={{
                position: 'relative',
                height: '30vh',
                overflow: 'hidden',
                borderRadius: 3,
                background: '#AA2321',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                opacity: bannerInView2 ? 1 : 0,
                transform: bannerInView2 ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out',
              }}
            >
              <Typography
                variant="h1"
                sx={{
                  position: 'absolute',
                  top: '30%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: '#fff',
                  fontWeight: 'bold',
                  textShadow: '2px 2px 8px rgba(0,0,0,0.5)',
                }}
              >
                SALE
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  position: 'absolute',
                  top: '70%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: '#fff',
                  fontWeight: 'bold',
                  textShadow: '2px 2px 8px rgba(0,0,0,0.5)',
                }}
              >
                Explore Exclusive Deals!
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Latest Arrivals Section */}
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Typography variant="h4" gutterBottom align="center" sx={{ fontWeight: 'bold', color: '#4C43CD' }}>
          Latest Arrivals
        </Typography>
        <Box
          ref={scrollContainerRef}
          onScroll={handleScroll}
          sx={{
            display: 'flex',
            overflowX: 'auto',
            gap: 2,
            padding: 1,
            flexWrap: 'nowrap',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {latestProducts.map((product, index) => (
            <Box
              key={product.id}
              sx={{
                flex: '0 0 auto',
                width: { xs: '75%', sm: '50%', md: '20%' },
              }}
            >
              <LatestArrivalCard product={product} index={index} />
            </Box>
          ))}
        </Box>
        <Box
          sx={{
            mt: 2,
            height: '4px',
            background: '#e0e0e0',
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              width: `${scrollProgress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #4C43CD 0%, #ff6f61 100%)',
              transition: 'width 0.2s ease',
            }}
          />
        </Box>
      </Container>

      {/* Testimonials Section */}
      <Testimony />

      {/* Footer Section - Updated */}
      <Box
        component="footer"
        sx={{
          py: 3,
          px: 1,
          mt: 'auto',
          background: '#4C43CD',
          color: '#fff',
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" sx={{ mb: 1 }}>
          © {new Date().getFullYear()} Style World - Fashion & Lifestyle. All rights reserved.
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Button color="inherit" component={Link} to="/shop" startIcon={<StoreIcon />}>
            Shop
          </Button>
          <Button color="inherit" component={Link} to="/contact" startIcon={<ContactMailIcon />}>
            Contact
          </Button>
          <Button
            color="inherit"
            component={Link}
            to={user && !user.isAnonymous ? '/' : '/login'}
            onClick={user && !user.isAnonymous ? handleLogout : undefined}
            startIcon={user && !user.isAnonymous ? <LogoutIcon /> : <LoginIcon />}
          >
            {user && !user.isAnonymous ? 'Logout' : 'Login'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

// Component for each Latest Arrival card with slide-in animation
function LatestArrivalCard({ product, index }) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  return (
    <Grid
      item
      xs={6}
      sm={4}
      md={3}
      ref={ref}
      sx={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateX(0)' : 'translateX(-50px)',
        transition: 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out',
        transitionDelay: `${index * 0.1}s`,
      }}
    >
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
        <CardActionArea component={Link} to="/shop">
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
              {product.description}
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
                  sx={{ color: '#4C43CD', fontWeight: 'bold' }}
                >
                  Rs.{product.markPrice || product.price}
                </Typography>
              )}
            </Box>
          </CardContent>
        </CardActionArea>
      </Card>
    </Grid>
  );
}

export default Hero;