import { useState, useEffect } from 'react';
import { Container, Typography, TextField, Button, Box, InputAdornment, IconButton, Card, CardContent, CircularProgress, useMediaQuery, useTheme, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db, signInWithPopup, signInWithRedirect, googleProvider, sendPasswordResetEmail, getRedirectResult } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInAnonymously } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';

function Login() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  
  // Auth states
  const [user, loading] = useAuthState(auth);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState(null);
  
  // Forgot password states
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const googleIconUrl = 'https://img.icons8.com/color/512/google-logo.png';

  // Handle redirect result
  useEffect(() => {
    let mounted = true;

    const handleRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result && mounted) {
          const user = result.user;
          await setDoc(doc(db, 'users', user.uid), {
            email: user.email,
            displayName: user.displayName || 'Google User',
            role: 'user',
            createdAt: new Date()
          }, { merge: true });
          navigate('/shop');
        }
      } catch (error) {
        console.error('Redirect error:', error);
        if (mounted) {
          setError(`Authentication error: ${error.message}`);
        }
      }
    };

    if (isMobile) {
      handleRedirect();
    }

    return () => {
      mounted = false;
    };
  }, [navigate, isMobile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      if (isRegister) {
        if (password !== confirmPassword) {
          setError('Passwords do not match');
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: email,
          role: 'user',
          createdAt: new Date()
        }, { merge: true });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate('/shop');
    } catch (error) {
      console.error('Auth error:', error);
      setError(error.message);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isRedirecting) return;
    
    try {
      setIsRedirecting(true);
      setError(null);

      if (isMobile) {
        await signInWithRedirect(auth, googleProvider);
      } else {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email,
          displayName: user.displayName || 'Google User',
          role: 'user',
          createdAt: new Date()
        }, { merge: true });
        navigate('/shop');
      }
    } catch (error) {
      console.error('Sign-in error:', error);
      setError(`Sign-in failed: ${error.message}`);
      setIsRedirecting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!resetEmail) {
      setError('Please enter your email address');
      return;
    }

    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetSent(true);
      setError(null);
    } catch (error) {
      console.error('Password reset error:', error);
      setError(`Failed to send reset email: ${error.message}`);
    }
  };

  const handleCloseForgotPassword = () => {
    setForgotPasswordOpen(false);
    setResetEmail('');
    setResetSent(false);
    setError(null);
  };

  const handleGuestContinue = async () => {
    try {
      const result = await signInAnonymously(auth);
      await setDoc(doc(db, 'users', result.user.uid), {
        role: 'guest',
        createdAt: new Date()
      }, { merge: true });
      navigate('/shop');
    } catch (error) {
      console.error('Anonymous sign-in error:', error);
      setError(`Failed to continue as guest: ${error.message}`);
    }
  };

  if (loading || isRedirecting) {
    return (
      <Container maxWidth="xs" sx={{ mt: 10, textAlign: 'center' }}>
        <CircularProgress size={60} sx={{ color: '#4C43CD' }} />
        <Typography variant="h6" sx={{ mt: 2, color: '#4C43CD' }}>
          {isRedirecting ? (isMobile ? 'Redirecting to Google...' : 'Signing in...') : 'Loading...'}
        </Typography>
      </Container>
    );
  }

  return (
    <Container
      maxWidth="xs"
      sx={{
        mt: 10,
        animation: 'fadeIn 1s ease-in-out',
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      <Card
        sx={{
          borderRadius: 3,
          background: '#fff',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
          p: 3,
        }}
      >
        <CardContent>
          {error && (
            <Typography color="error" sx={{ mb: 2, textAlign: 'center' }}>
              {error}
            </Typography>
          )}
          <Typography
            variant="h4"
            gutterBottom
            align="center"
            sx={{ fontWeight: 'bold', color: '#4C43CD' }}
          >
            {isRegister ? 'Register' : 'Login'}
          </Typography>
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              autoComplete="email"
              variant="outlined"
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
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              autoComplete={isRegister ? "new-password" : "current-password"}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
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
            {!isRegister && (
              <Typography
                variant="body2"
                align="right"
                sx={{
                  mt: 1,
                  color: '#4C43CD',
                  cursor: 'pointer',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
                onClick={() => setForgotPasswordOpen(true)}
              >
                Forgot Password?
              </Typography>
            )}
            {isRegister && (
              <TextField
                fullWidth
                label="Confirm Password"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                margin="normal"
                required
                autoComplete="new-password"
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
            )}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{
                mt: 2,
                py: 1.5,
                borderRadius: '25px',
                background: '#4C43CD',
                color: '#fff',
                fontWeight: 'bold',
                textTransform: 'none',
                '&:hover': {
                  background: '#3b33a6',
                },
              }}
            >
              {isRegister ? 'Register' : 'Login'}
            </Button>
            <Button
              onClick={() => setIsRegister(!isRegister)}
              fullWidth
              variant="outlined"
              sx={{
                mt: 1,
                py: 1.5,
                borderRadius: '25px',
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
              {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
            </Button>
            {!isMobile && (
              <>
                <Typography variant="body1" align="center" sx={{ mt: 2, color: '#757575' }}>
                  or
                </Typography>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<img src={googleIconUrl} alt="Google" style={{ width: 24, height: 24 }} />}
                  onClick={handleGoogleSignIn}
                  sx={{
                    mt: 2,
                    py: 1.5,
                    borderRadius: '25px',
                    borderColor: '#4C43CD',
                    color: '#4C43CD',
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: '#3b33a6',
                      backgroundColor: 'rgba(76, 67, 205, 0.1)',
                    },
                  }}
                >
                  Login with Google
                </Button>
              </>
            )}
            <Button
              variant="outlined"
              fullWidth
              startIcon={<PersonOutlineIcon />}
              onClick={handleGuestContinue}
              sx={{
                mt: 2,
                mb: 2,
                py: 1.5,
                borderRadius: '25px',
                borderColor: '#4C43CD',
                color: '#4C43CD',
                textTransform: 'none',
                fontWeight: 'bold',
                '&:hover': {
                  borderColor: '#3b33a6',
                  backgroundColor: 'rgba(76, 67, 205, 0.1)',
                },
              }}
            >
              Continue as Guest
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Forgot Password Dialog */}
      <Dialog open={forgotPasswordOpen} onClose={handleCloseForgotPassword}>
        <DialogTitle sx={{ color: '#4C43CD', fontWeight: 'bold' }}>
          Reset Password
        </DialogTitle>
        <DialogContent>
          {resetSent ? (
            <Typography>
              Password reset email has been sent. Please check your inbox.
            </Typography>
          ) : (
            <>
              <Typography sx={{ mb: 2 }}>
                Enter your email address and we'll send you a link to reset your password.
              </Typography>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                margin="normal"
                required
                autoComplete="email"
                variant="outlined"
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
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseForgotPassword} sx={{ color: '#4C43CD' }}>
            Close
          </Button>
          {!resetSent && (
            <Button
              onClick={handleForgotPassword}
              variant="contained"
              sx={{
                background: '#4C43CD',
                color: '#fff',
                '&:hover': {
                  background: '#3b33a6',
                },
              }}
            >
              Send Reset Link
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Login;