import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import './global.css';

import { Box, Grid, ThemeProvider } from '@mui/material';
import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';

import SponsoredByBMFBLogo2 from './assets/BMFTR_logo.jpg';
import HochschuleBonnRheinSiegLogo from './assets/h-brs-logo.jpg';
import KatholischeHochschuleNRWLogo from './assets/katho-logo.svg';
import NanoGiantsLogo from './assets/nanogiants_logo.svg';
import UniSiegen2Logo from './assets/uni-siegen-2-logo.png';
import UniSiegenLogo from './assets/uni-siegen-logo.png';
import { NetworkStatusIndicator } from './components/NetworkStatusIndicator';
import { OnboardingCarousel } from './components/modals/OnboardingCarousel';
import { PWAMobileBanner } from './components/pwa/PWAMobileBanner';
import { useOnboardingCarousel } from './hooks/useOnboardingCarousel';
import './i18n';
import { router } from './router';
import theme from './theme';

const AppWithModals = () => {
  const { showOnboardingCarousel, closeOnboardingCarousel } = useOnboardingCarousel();

  // Scale modifiers for each logo to balance visual appearance
  // Adjust these values to make logos appear more balanced (0.5 = 50%, 1.0 = 100%, 1.5 = 150%)
  const logoScales = {
    bmbf: 1.0, // BMBF logo
    uniSiegen: 1.0, // University of Siegen (original)
    uniSiegen2: 0.5, // University of Siegen (variant 2)
    hochschule: 1.0, // Hochschule Bonn-Rhein-Sieg
    katho: 0.8, // Katholische Hochschule NRW
    nanogiants: 0.5, // NanoGiants
  };

  return (
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />

      {/* PWA Mobile Banner */}
      <PWAMobileBanner />

      {/* Network Status Indicator */}
      <NetworkStatusIndicator />

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: { xs: '16px', md: '24px' },
          gap: { xs: '12px', md: '16px' },
          maxWidth: '100%',
          margin: '0 auto',
        }}>
        <Grid
          container
          spacing={{ xs: 2, md: 3 }}
          sx={{
            padding: { xs: '20px 16px', md: '16px 24px' },
            width: '100%',
            margin: '0 auto',
            justifyContent: 'center',
            '& .MuiGrid-item': {
              paddingTop: '0 !important',
              paddingLeft: '0 !important',
            },
          }}>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: { xs: '120px', md: '80px' },
              }}>
              <Box
                component="img"
                src={SponsoredByBMFBLogo2}
                alt="Sponsored by BMBF"
                sx={{
                  height: { xs: `${150 * logoScales.bmbf}px`, md: `${100 * logoScales.bmbf}px` },
                  width: 'auto',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: { xs: '120px', md: '80px' },
              }}>
              <Box
                component="img"
                src={UniSiegenLogo}
                alt="University of Siegen"
                sx={{
                  height: { xs: `${150 * logoScales.uniSiegen}px`, md: `${100 * logoScales.uniSiegen}px` },
                  width: 'auto',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: { xs: '120px', md: '80px' },
              }}>
              <Box
                component="img"
                src={UniSiegen2Logo}
                alt="University of Siegen"
                sx={{
                  height: { xs: `${150 * logoScales.uniSiegen2}px`, md: `${100 * logoScales.uniSiegen2}px` },
                  width: 'auto',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: { xs: '120px', md: '80px' },
              }}>
              <Box
                component="img"
                src={HochschuleBonnRheinSiegLogo}
                alt="Hochschule Bonn-Rhein-Sieg"
                sx={{
                  height: { xs: `${150 * logoScales.hochschule}px`, md: `${100 * logoScales.hochschule}px` },
                  width: 'auto',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: { xs: '120px', md: '80px' },
              }}>
              <Box
                component="img"
                src={KatholischeHochschuleNRWLogo}
                alt="Katholische Hochschule NRW"
                sx={{
                  height: { xs: `${150 * logoScales.katho}px`, md: `${100 * logoScales.katho}px` },
                  width: 'auto',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: { xs: '120px', md: '80px' },
              }}>
              <Box
                component="img"
                src={NanoGiantsLogo}
                alt="NanoGiants"
                sx={{
                  height: { xs: `${150 * logoScales.nanogiants}px`, md: `${100 * logoScales.nanogiants}px` },
                  width: 'auto',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>

      <OnboardingCarousel open={showOnboardingCarousel} onClose={closeOnboardingCarousel} />
    </ThemeProvider>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

root.render(
  <StrictMode>
    <AppWithModals />
  </StrictMode>,
);
