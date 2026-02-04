import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Switch,
  Typography,
} from '@mui/material';
import { FunctionComponent, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useOnboardingCarousel } from '../../hooks/useOnboardingCarousel';
import { usePreferencesStore } from '../../store/preferences';

import { PWAGuideModal } from './PWAGuideModal';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const SettingsModal: FunctionComponent<Props> = ({ open, onClose }) => {
  const { t } = useTranslation();
  const { hintsEnabled, setHintsEnabled } = usePreferencesStore();
  const { resetOnboardingCarousel } = useOnboardingCarousel();
  const [showResetSuccess, setShowResetSuccess] = useState(false);
  const [showPWAGuide, setShowPWAGuide] = useState(false);

  const handleHintsToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    setHintsEnabled(event.target.checked);
  };

  const handleResetGuidelines = () => {
    // Clear all guideline localStorage keys
    const keys = Object.keys(localStorage).filter(key => key.startsWith('crosscom-') && key.includes('-guideline-shown'));
    keys.forEach(key => localStorage.removeItem(key));

    // Also reset welcome modal
    localStorage.removeItem('crosscom-welcome-modal-shown');

    setShowResetSuccess(true);
    setTimeout(() => setShowResetSuccess(false), 3000);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="settings-dialog-title"
      aria-describedby="settings-dialog-description"
      maxWidth="sm"
      fullWidth>
      <DialogTitle id="settings-dialog-title">{t('dashboard.settings')}</DialogTitle>
      <DialogContent>
        <Box sx={{ py: 2 }}>
          {showResetSuccess && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {t('preferences.resetSuccessMessage')}
            </Alert>
          )}

          <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
            {t('preferences.hintsAndTips')}
          </Typography>

          <FormControlLabel
            control={<Switch checked={hintsEnabled} onChange={handleHintsToggle} color="primary" />}
            label={
              <Box>
                <Typography variant="body1">{t('preferences.hintsEnabled')}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('preferences.hintsDescription')}
                </Typography>
              </Box>
            }
            sx={{ alignItems: 'flex-start', ml: 0 }}
          />

          <Divider sx={{ my: 3 }} />

          <Box sx={{ mb: 2 }}>
            <Typography variant="body1" sx={{ mb: 1, fontWeight: 500 }}>
              {t('preferences.installApp')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('preferences.installAppDescription')}
            </Typography>
            <Button variant="outlined" color="primary" onClick={() => setShowPWAGuide(true)} sx={{ mb: 2 }}>
              {t('preferences.showInstallGuide')}
            </Button>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ mb: 2 }}>
            <Typography variant="body1" sx={{ mb: 1, fontWeight: 500 }}>
              {t('preferences.showOnboarding')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('preferences.showOnboardingDescription')}
            </Typography>
            <Button variant="outlined" color="primary" onClick={resetOnboardingCarousel}>
              {t('preferences.showOnboarding')}
            </Button>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ mb: 2 }}>
            <Typography variant="body1" sx={{ mb: 1, fontWeight: 500 }}>
              {t('preferences.resetGuidelines')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('preferences.resetGuidelinesDescription')}
            </Typography>
            <Button variant="outlined" color="secondary" onClick={handleResetGuidelines} disabled={!hintsEnabled}>
              {t('preferences.resetGuidelines')}
            </Button>
          </Box>

          {!hintsEnabled && (
            <Alert severity="info" sx={{ mt: 2 }}>
              {t('preferences.hintsDisabledInfo')}
            </Alert>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="primary">
          {t('welcome.understood')}
        </Button>
      </DialogActions>

      <PWAGuideModal open={showPWAGuide} onClose={() => setShowPWAGuide(false)} />
    </Dialog>
  );
};
