import { useState, useEffect, useRef } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Avatar,
} from '@mui/material';
import { useInView } from 'react-intersection-observer';
import StarIcon from '@mui/icons-material/Star';

function Testimony() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollContainerRef = useRef(null);

  const { ref: sectionRef, inView: sectionInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        setLoading(true);
        const mockTestimonials = [
          {
            id: 1,
            name: 'Amrit Sharma',
            text: 'Style World has completely transformed my wardrobe! The quality is amazing, and the shipping was super fast.',
            rating: 5,
            avatar: 'A',
          },
          {
            id: 2,
            name: 'Kishor Giri',
            text: 'The quality of clothes from Style World is amazing. Fast delivery and excellent customer service!',
            rating: 5,
            avatar: 'K',
          },
          {
            id: 3,
            name: 'Sandeep Sapkota',
            text: 'Affordable prices and stunning styles. My go-to store for fashion now!',
            rating: 5,
            avatar: 'S',
          },
        ];
        setTestimonials(mockTestimonials);
      } catch (error) {
        console.error('Error fetching testimonials:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTestimonials();
  }, []);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollLeft = container.scrollLeft;
      const scrollWidth = container.scrollWidth - container.clientWidth;
      const progress = (scrollLeft / scrollWidth) * 100;
      setScrollProgress(progress);
    }
  };

  if (loading) {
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
        mt: 4,
        mb: 4,
        py: 4,
        background: '#fff',
      }}
    >
      <Box
        ref={sectionRef}
        sx={{
          opacity: sectionInView ? 1 : 0,
          transform: sectionInView ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out',
        }}
      >
        <Typography
          variant="h4"
          gutterBottom
          align="center"
          sx={{ fontWeight: 'bold', color: '#4C43CD', mb: 4 }}
        >
          What Our Customers Say
        </Typography>
        {/* Mobile View: Horizontal Scrolling */}
        <Box
          ref={scrollContainerRef}
          onScroll={handleScroll}
          sx={{
            display: { xs: 'flex', md: 'none' }, // Show on mobile, hide on desktop
            overflowX: 'auto',
            gap: 2,
            padding: 1,
            flexWrap: 'nowrap',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {testimonials.map((testimonial) => (
            <Box
              key={testimonial.id}
              sx={{
                flex: '0 0 80%',
                width: '80%',
              }}
            >
              <TestimonialCard testimonial={testimonial} />
            </Box>
          ))}
        </Box>
        {/* Desktop View: Grid Layout */}
        <Grid
          container
          spacing={2}
          sx={{
            display: { xs: 'none', md: 'flex' }, // Show on desktop, hide on mobile
            justifyContent: 'center',
          }}
        >
          {testimonials.map((testimonial) => (
            <Grid item xs={12} md={4} key={testimonial.id}>
              <TestimonialCard testimonial={testimonial} />
            </Grid>
          ))}
        </Grid>
        {/* Scroll Progress Bar (Mobile Only) */}
        <Box
          sx={{
            mt: 2,
            height: '4px',
            background: '#e0e0e0',
            borderRadius: '2px',
            overflow: 'hidden',
            display: { xs: 'block', md: 'none' },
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
      </Box>
    </Container>
  );
}

function TestimonialCard({ testimonial }) {
  return (
    <Card
      sx={{
        minWidth: { md: '300px' }, // Ensure cards aren't too skinny on desktop
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '10px',
        background: '#fff',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
      }}
    >
      <CardContent sx={{ flexGrow: 1, p: 2, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} sx={{ color: '#FFD700', fontSize: '16px' }} />
          ))}
        </Box>
        <Typography
          variant="body1"
          sx={{
            color: '#000',
            fontSize: '14px',
            lineHeight: 1.5,
            mb: 2,
            minHeight: '60px', // Ensure consistent height for text
          }}
        >
          "{testimonial.text}"
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ bgcolor: '#E0F7FA', color: '#000', width: 40, height: 40 }}>
            {testimonial.avatar}
          </Avatar>
          <Box sx={{ textAlign: 'left' }}>
            <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#000' }}>
              {testimonial.name}
            </Typography>
            <Typography variant="body2" sx={{ color: '#757575', fontSize: '12px' }}>
              Verified Buyer
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default Testimony;