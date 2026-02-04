import { Close as CloseIcon, GetApp as InstallIcon } from '@mui/icons-material';
import { Box, Button, IconButton, keyframes, Paper, Typography, useMediaQuery, useTheme } from '@mui/material';
import { FunctionComponent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePWAInstall } from '../../hooks/usePWAInstall';

// Animation keyframes for the attention-grabbing bounce
const bounceAnimation = keyframes`
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-8px);
  }
  60% {
    transform: translateY(-4px);
  }
`;

interface Props {
  className?: string;
}

export const PWAInstallBanner: FunctionComponent<Props> = ({ className }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { canInstall, showInstallPrompt, isIOS, isStandalone, installPWA, dismissInstallPrompt } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    // Check if user has previously dismissed the banner within 24 hours
    const checkDismissal = () => {
      try {
        const dismissalData = localStorage.getItem('pwa-banner-dismissed');
        if (dismissalData) {
          const parsed = JSON.parse(dismissalData);
          const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
          return parsed.timestamp > twentyFourHoursAgo;
        }
      } catch (error) {
        // If parsing fails, treat as not dismissed
        localStorage.removeItem('pwa-banner-dismissed');
      }
      return false;
    };

    setIsDismissed(checkDismissal());
  }, []);

  // Animation timer effect
  useEffect(() => {
    if (isDismissed || isStandalone || !showInstallPrompt || !canInstall || !isMobile) {
      return;
    }

    // Initial delay of 5 seconds, then repeat every 30 seconds
    const initialTimer = setTimeout(() => {
      setShouldAnimate(true);

      // Set up recurring animation every 30 seconds
      const recurringTimer = setInterval(() => {
        setShouldAnimate(true);
      }, 30000);

      return () => clearInterval(recurringTimer);
    }, 5000);

    return () => clearTimeout(initialTimer);
  }, [isDismissed, isStandalone, showInstallPrompt, canInstall, isMobile]);

  // Reset animation after it completes
  useEffect(() => {
    if (shouldAnimate) {
      const timer = setTimeout(() => {
        setShouldAnimate(false);
      }, 1000); // Animation duration

      return () => clearTimeout(timer);
    }
  }, [shouldAnimate]);

  const handleDismiss = () => {
    setIsDismissed(true);
    const dismissalData = {
      dismissed: true,
      timestamp: Date.now(),
    };
    localStorage.setItem('pwa-banner-dismissed', JSON.stringify(dismissalData));
    dismissInstallPrompt();
  };

  const handleInstall = () => {
    try {
      installPWA();
      setIsDismissed(true);
    } catch (error) {
      // If installPWA fails (no deferred prompt), show manual instructions
      if (isIOS) {
        alert(t('pwa.install.description.ios'));
      } else {
        alert(t('pwa.install.description.manual'));
      }
    }
  };

  // Only show on mobile devices when PWA is not installed, can be installed, and not dismissed
  if (!isMobile || isStandalone || !showInstallPrompt || !canInstall || isDismissed) {
    return null;
  }

  return (
    <Paper
      className={className}
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: theme.zIndex.snackbar,
        borderRadius: '16px 16px 0 0',
        backgroundColor: theme.palette.primary.main,
        color: theme.palette.primary.contrastText,
        p: 2,
        m: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15)',
        animation: shouldAnimate ? `${bounceAnimation} 1s ease-in-out` : 'none',
      }}>
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
          {t('pwa.mobile.banner.title')}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.9, fontSize: '0.875rem' }}>
          {isIOS ? t('pwa.mobile.banner.description.ios') : t('pwa.mobile.banner.description.default')}
        </Typography>
      </Box>

      <Button
        variant="contained"
        size="small"
        startIcon={<InstallIcon />}
        onClick={handleInstall}
        sx={{
          backgroundColor: theme.palette.common.white,
          color: theme.palette.primary.main,
          fontWeight: 600,
          textTransform: 'none',
          borderRadius: '8px',
          px: 2,
          '&:hover': {
            backgroundColor: theme.palette.grey[100],
          },
        }}>
        {isIOS ? t('pwa.install.ios') : t('pwa.install.install')}
      </Button>

      <IconButton
        size="small"
        onClick={handleDismiss}
        aria-label={t('common.close')}
        sx={{
          color: theme.palette.primary.contrastText,
          opacity: 0.8,
          '&:hover': {
            opacity: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
          },
        }}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </Paper>
  );
};

// Backward compatibility export
export const PWAMobileBanner = PWAInstallBanner;
