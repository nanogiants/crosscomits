import { KeyboardArrowLeft, KeyboardArrowRight } from '@mui/icons-material';
import { Box, Button, Dialog, DialogActions, DialogContent, MobileStepper, Typography, useTheme } from '@mui/material';
import { FunctionComponent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { LanguageSelector } from '../LanguageSelector';

interface Props {
  open: boolean;
  onClose: () => void;
}

const onboardingSteps = ['welcome', 'platform', 'community', 'pwa'];

export const OnboardingCarousel: FunctionComponent<Props> = ({ open, onClose }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const maxSteps = onboardingSteps.length;

  const animateToStep = (newStep: number) => {
    if (isAnimating) return;

    setIsAnimating(true);
    setActiveStep(newStep);

    setTimeout(() => {
      setIsAnimating(false);
    }, 300); // Match animation duration
  };

  const handleNext = () => {
    if (activeStep === maxSteps - 1) {
      onClose();
    } else {
      animateToStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    animateToStep(activeStep - 1);
  };

  const handleSkip = () => {
    onClose();
  };

  // Swipe functionality
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd || isAnimating) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && activeStep < maxSteps - 1) {
      animateToStep(activeStep + 1);
    }
    if (isRightSwipe && activeStep > 0) {
      animateToStep(activeStep - 1);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={(_event, reason) => {
        // Only allow closing via skip button, not backdrop or escape
        if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
          return;
        }
        onClose();
      }}
      aria-labelledby="onboarding-dialog-title"
      aria-describedby="onboarding-dialog-description"
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
        },
      }}>
      <Box
        sx={{
          position: 'relative',
          background: `linear-gradient(135deg, ${theme.palette.primary.main}20 0%, ${theme.palette.secondary.main}10 100%)`,
          p: { xs: 2, md: 3 },
          pt: { xs: 4, md: 3 },
          textAlign: 'center',
        }}>
        {/* Mobile: Top row with language and skip */}
        <Box
          sx={{
            display: { xs: 'flex', md: 'none' },
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'absolute',
            top: 8,
            left: 8,
            right: 8,
            zIndex: 1,
          }}>
          <LanguageSelector />
          <Button
            onClick={handleSkip}
            sx={{
              color: theme.palette.text.secondary,
              minWidth: 'auto',
              px: 1,
            }}
            variant="text"
            size="small">
            {t('onboarding.skip')}
          </Button>
        </Box>

        {/* Desktop: Positioned absolutely */}
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            top: 16,
            left: 16,
          }}>
          <LanguageSelector />
        </Box>

        <Button
          onClick={handleSkip}
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            top: 16,
            right: 16,
            color: theme.palette.text.secondary,
            minWidth: 'auto',
            px: 1,
          }}
          variant="text"
          size="small">
          {t('onboarding.skip')}
        </Button>

        <Typography
          variant="h4"
          sx={{
            mb: 1,
            fontWeight: 600,
            fontSize: { xs: '1.5rem', md: '2rem' },
            mt: { xs: 3, md: 0 },
            px: { xs: 1, md: 0 },
          }}>
          {t('onboarding.title')}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" sx={{ px: { xs: 1, md: 0 } }}>
          {t('onboarding.subtitle')}
        </Typography>
      </Box>

      <DialogContent
        sx={{
          p: 0,
          overflow: 'hidden',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        }}>
        <Box
          ref={containerRef}
          sx={{
            position: 'relative',
            minHeight: { xs: 200, md: 240 },
            flex: 1,
            overflow: 'auto',
          }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}>
          {/* Sliding container */}
          <Box
            sx={{
              display: 'flex',
              width: `${maxSteps * 100}%`,
              transform: `translateX(-${(activeStep * 100) / maxSteps}%)`,
              transition: isAnimating ? 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
              minHeight: '100%',
            }}>
            {onboardingSteps.map(step => (
              <Box
                key={step}
                sx={{
                  width: `${100 / maxSteps}%`,
                  py: { xs: 3, md: 4 },
                  px: { xs: 2, md: 4 },
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'flex-start',
                  flexShrink: 0,
                  minHeight: '100%',
                  overflowY: 'auto',
                }}>
                <Box
                  sx={{
                    maxWidth: 480,
                    width: '100%',
                    textAlign: 'center',
                    px: 2,
                    py: { xs: 2, md: 3 },
                  }}>
                  <Typography
                    variant="h4"
                    sx={{
                      mb: 3,
                      fontWeight: 600,
                      fontSize: { xs: '1.5rem', md: '1.75rem' },
                      color: theme.palette.text.primary,
                      lineHeight: 1.3,
                    }}>
                    {t(`onboarding.steps.${step}.title`)}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      lineHeight: 1.7,
                      fontSize: { xs: '0.95rem', md: '1rem' },
                      color: theme.palette.text.secondary,
                      maxWidth: 400,
                      mx: 'auto',
                      whiteSpace: 'pre-line',
                    }}>
                    {t(`onboarding.steps.${step}.description`)}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </DialogContent>

      {/* Fixed stepper at bottom */}
      <Box sx={{ px: 2, flexShrink: 0 }}>
        <MobileStepper
          variant="dots"
          steps={maxSteps}
          position="static"
          activeStep={activeStep}
          sx={{
            background: 'transparent',
            justifyContent: 'center',
            '& .MuiMobileStepper-dot': {
              backgroundColor: theme.palette.grey[300],
              width: 12,
              height: 12,
              mx: 0.5,
            },
            '& .MuiMobileStepper-dotActive': {
              backgroundColor: theme.palette.primary.main,
            },
          }}
          nextButton={<div />}
          backButton={<div />}
        />
      </Box>

      <DialogActions
        sx={{
          justifyContent: 'space-between',
          p: 3,
          pt: 1,
          flexShrink: 0,
        }}>
        <Box>
          {activeStep > 0 && (
            <Button onClick={handleBack} startIcon={<KeyboardArrowLeft />} variant="text" color="primary">
              {t('onboarding.back')}
            </Button>
          )}
        </Box>

        <Button
          onClick={handleNext}
          endIcon={activeStep < maxSteps - 1 ? <KeyboardArrowRight /> : undefined}
          variant="contained"
          color="primary"
          size="large"
          sx={{
            borderRadius: 2,
            px: 3,
          }}>
          {activeStep === maxSteps - 1 ? t('onboarding.getStarted') : t('onboarding.next')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
