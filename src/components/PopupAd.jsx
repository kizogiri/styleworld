import { useState, useEffect } from 'react';
import { Box, Typography, Button, CardMedia } from '@mui/material';
import { remoteConfig, fetchAndActivate, getValue } from '../firebase.js';

function PopupAd() {
  const [showAd, setShowAd] = useState(null); // 'ad1' or 'ad2'
  const [isClosing, setIsClosing] = useState(false);
  const [ad1Data, setAd1Data] = useState(null);
  const [ad2Data, setAd2Data] = useState(null);

  useEffect(() => {
    const fetchAdConfig = async () => {
      try {
        await fetchAndActivate(remoteConfig);
        console.log('Remote Config fetched and activated');

        // Ad 1 parameters
        const ad1 = {
          imageUrl: getValue(remoteConfig, 'ad_image_url').asString(),
          description: getValue(remoteConfig, 'ad_description').asString(),
          linkUrl: getValue(remoteConfig, 'ad_link_url').asString(),
          displayTime: getValue(remoteConfig, 'ad_display_time').asNumber(),
        };

        // Ad 2 parameters
        const ad2 = {
          imageUrl: getValue(remoteConfig, 'ad2_image_url').asString(),
          description: getValue(remoteConfig, 'ad2_description').asString(),
          linkUrl: getValue(remoteConfig, 'ad2_link_url').asString(),
          displayTime: getValue(remoteConfig, 'ad2_display_time').asNumber(),
        };

        // Validate and set ads
        const isAd1Valid =
          ad1.imageUrl && ad1.description && ad1.linkUrl && ad1.displayTime >= 0;
        const isAd2Valid =
          ad2.imageUrl && ad2.description && ad2.linkUrl && ad2.displayTime >= 0;

        if (isAd1Valid) {
          setAd1Data(ad1);
          setShowAd('ad1'); // Show Ad 1 immediately
          console.log('Ad 1 set to display immediately:', ad1);
        } else {
          console.log('Ad 1 is not valid');
        }

        if (isAd2Valid) {
          setAd2Data(ad2);
          console.log('Ad 2 scheduled for:', ad2.displayTime, 'seconds', ad2);
          const ad2TimeoutId = setTimeout(() => {
            setShowAd('ad2');
            console.log('Ad 2 triggered after delay');
          }, ad2.displayTime * 1000);
          return () => clearTimeout(ad2TimeoutId); // Cleanup Ad 2 timeout
        } else {
          console.log('Ad 2 is not valid');
        }
      } catch (error) {
        console.error('Error fetching Remote Config:', error);
      }
    };

    fetchAdConfig();
  }, []);

  const handleClose = (e) => {
    e.stopPropagation();
    setIsClosing(true);
    setTimeout(() => {
      setShowAd(null);
      setIsClosing(false);
    }, 300);
  };

  const handleClick = () => {
    const currentAd = showAd === 'ad1' ? ad1Data : ad2Data;
    if (currentAd && currentAd.linkUrl) {
      window.open(currentAd.linkUrl, '_blank');
      handleClose(new Event('click'));
    }
  };

  if (!showAd) return null;

  const currentAd = showAd === 'ad1' ? ad1Data : ad2Data;
  if (!currentAd) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        bgcolor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1400,
        opacity: isClosing ? 0 : 1,
        transition: 'opacity 0.3s ease-in-out',
      }}
      onClick={handleClose}
    >
      <Box
        sx={{
          bgcolor: 'white',
          borderRadius: 2,
          p: 2,
          maxWidth: '400px',
          width: '90%',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
          transform: isClosing ? 'scale(0.9)' : 'scale(1)',
          opacity: isClosing ? 0 : 1,
          transition: 'transform 0.3s ease-in-out, opacity 0.3s ease-in-out',
          cursor: 'pointer',
        }}
        onClick={(e) => {
          e.stopPropagation();
          handleClick();
        }}
      >
        <CardMedia
          component="img"
          image={currentAd.imageUrl}
          alt="Ad Banner"
          sx={{ height: 150, objectFit: 'cover', borderRadius: 1, mb: 2 }}
        />
        <Typography variant="body1" sx={{ mb: 2, textAlign: 'center' }}>
          {currentAd.description}
        </Typography>
        <Button
          variant="outlined"
          color="error"
          fullWidth
          onClick={handleClose}
          sx={{ borderRadius: '20px' }}
        >
          Close
        </Button>
      </Box>
    </Box>
  );
}

export default PopupAd;