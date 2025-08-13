import { useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';

function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    const formData = { name, email, message };

    try {
      const response = await fetch('https://server-trendx-email.vercel.app/send-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to send contact message');

      const result = await response.json();
      console.log('Server response:', result);

      setName('');
      setEmail('');
      setMessage('');
      setIsSubmitting(false);
      setSubmitStatus({ type: 'success', message: 'Your message has been sent successfully.' });
    } catch (error) {
      console.error('Error submitting contact form:', error);
      setIsSubmitting(false);
      setSubmitStatus({ type: 'error', message: 'Failed to send your message. Please try again.' });
    }
  };

  return (
    <Container
      maxWidth="md"
      sx={{
        mt: 10,
        animation: 'fadeIn 1s ease-in-out',
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        background: '#fff',
      }}
    >
      <Card
        sx={{
          borderRadius: 3,
          background: '#fff',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
          p: 3,
          mb: 4,
        }}
      >
        <CardContent>
          <Typography
            variant="h4"
            gutterBottom
            align="center"
            sx={{ fontWeight: 'bold', color: '#4C43CD' }}
          >
            Get in Touch
          </Typography>
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              margin="normal"
              required
              disabled={isSubmitting}
              placeholder="Enter your full name"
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
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              disabled={isSubmitting}
              placeholder="Enter your email address"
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
              label="Your Message"
              multiline
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              margin="normal"
              required
              disabled={isSubmitting}
              placeholder="How can we assist you today?"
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
            <Box sx={{ mt: 2, position: 'relative', textAlign: 'center' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting || !name || !email || !message}
                sx={{
                  minWidth: '150px',
                  py: 1.5,
                  borderRadius: '25px',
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
                {isSubmitting ? 'Sending...' : 'Submit Inquiry'}
              </Button>
              {isSubmitting && (
                <CircularProgress
                  size={24}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    marginTop: '-12px',
                    marginLeft: '-12px',
                    color: '#4C43CD',
                  }}
                />
              )}
            </Box>
            {submitStatus && (
              <Typography
                variant="body2"
                sx={{
                  mt: 2,
                  textAlign: 'center',
                  color: submitStatus.type === 'success' ? '#388e3c' : '#d32f2f',
                  fontWeight: 'bold',
                }}
              >
                {submitStatus.message}
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* About Us Section */}
      <Card
        sx={{
          borderRadius: 3,
          background: '#fff',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
          p: 3,
          mb: 4,
        }}
      >
        <CardContent>
          <Typography
            variant="h4"
            gutterBottom
            align="center"
            sx={{ fontWeight: 'bold', color: '#4C43CD', mb: 3 }}
          >
            About Us
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4, alignItems: 'center' }}>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ fontWeight: 'bold', color: '#333', mb: 2 }}
              >
                Welcome to Style World
              </Typography>
              <Typography
                variant="body1"
                paragraph
                sx={{ color: '#666', lineHeight: 1.8, mb: 2 }}
              >
                We are passionate about bringing you the latest trends in fashion and lifestyle. 
                Our mission is to provide high-quality, stylish products that help you express 
                your unique personality and stay ahead of the curve.
              </Typography>
              <Typography
                variant="body1"
                paragraph
                sx={{ color: '#666', lineHeight: 1.8, mb: 2 }}
              >
                Founded with a vision to make fashion accessible to everyone, we curate 
                collections that blend contemporary style with timeless elegance. Our team 
                of fashion enthusiasts works tirelessly to source the best products and 
                deliver exceptional customer experiences.
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: '#666', lineHeight: 1.8 }}
              >
                Whether you're looking for the perfect outfit for a special occasion or 
                everyday essentials that make you feel confident, we're here to help you 
                discover your signature style.
              </Typography>
            </Box>
            
            <Box sx={{ flex: 1, textAlign: 'center' }}>
              <Box
                sx={{
                  width: '100%',
                  maxWidth: 300,
                  height: 200,
                  background: 'linear-gradient(135deg, #4C43CD 0%, #6c63ff 100%)',
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <Typography
                  variant="h3"
                  sx={{ color: '#fff', fontWeight: 'bold' }}
                >
                  Style World
                </Typography>
              </Box>
              <Typography
                variant="h6"
                sx={{ color: '#4C43CD', fontWeight: 'bold', mb: 1 }}
              >
                Your Style, Your Story
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: '#666' }}
              >
                Discover the latest trends and express yourself
              </Typography>
            </Box>
          </Box>

          {/* Company Information Section */}
          <Box sx={{ mt: 4, p: 3, background: '#f8f9fa', borderRadius: 2 }}>
            <Typography
              variant="h5"
              gutterBottom
              align="center"
              sx={{ fontWeight: 'bold', color: '#333', mb: 3 }}
            >
              Company Information
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ fontWeight: 'bold', color: '#4C43CD', mb: 2 }}
                >
                  Style World
                </Typography>
                <Typography
                  variant="body1"
                  paragraph
                  sx={{ color: '#666', lineHeight: 1.8, mb: 2 }}
                >
                  This Page is Managed by firm "Style World" and address is Siddharthanagar-12, 
                  Bhairahawa. We are registered as Style World in Banijya Bhivag with registration 
                  Number 22206/065 and PAN Number is 303064365.
                </Typography>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ fontWeight: 'bold', color: '#333', mb: 2 }}
                >
                  For Any Enquiries
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ color: '#666', lineHeight: 1.8, mb: 1 }}
                >
                  Contact - Krishna Raj Giri
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ 
                    color: '#4C43CD', 
                    fontWeight: 'bold',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    '&:hover': {
                      color: '#3b33a6'
                    }
                  }}
                  onClick={() => window.open('tel:9847022044')}
                >
                  Mobile - 9847022044
                </Typography>
              </Box>
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Box
                  sx={{
                    width: 120,
                    height: 120,
                    background: 'linear-gradient(135deg, #4C43CD 0%, #6c63ff 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(76, 67, 205, 0.3)',
                  }}
                >
                  <Typography
                    variant="h4"
                    sx={{ color: '#fff', fontWeight: 'bold' }}
                  >
                    SW
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Values Section */}
          <Box sx={{ mt: 4 }}>
            <Typography
              variant="h5"
              gutterBottom
              align="center"
              sx={{ fontWeight: 'bold', color: '#333', mb: 3 }}
            >
              Our Values
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3 }}>
              <Box sx={{ flex: 1, textAlign: 'center', p: 2 }}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    background: '#4C43CD',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold' }}>
                    ✨
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                  Quality
                </Typography>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  We never compromise on quality, ensuring every product meets our high standards.
                </Typography>
              </Box>
              
              <Box sx={{ flex: 1, textAlign: 'center', p: 2 }}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    background: '#4C43CD',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold' }}>
                    🎯
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                  Innovation
                </Typography>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  Constantly evolving and bringing you the latest trends and styles.
                </Typography>
              </Box>
              
              <Box sx={{ flex: 1, textAlign: 'center', p: 2 }}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    background: '#4C43CD',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold' }}>
                    ❤️
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                  Customer First
                </Typography>
                <Typography variant="body2" sx={{ color: '#666' }}>
                  Your satisfaction is our priority. We're here to help you look and feel amazing.
                </Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
}

export default Contact;