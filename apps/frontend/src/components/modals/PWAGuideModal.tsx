import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, List, ListItem, ListItemText } from '@mui/material';
import { FunctionComponent } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const PWAGuideModal: FunctionComponent<Props> = ({ open, onClose }) => {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="pwa-guide-dialog-title"
      aria-describedby="pwa-guide-dialog-description"
      maxWidth="md"
      fullWidth>
      <DialogTitle id="pwa-guide-dialog-title">{t('pwa.title')}</DialogTitle>
      <DialogContent>
        <Box sx={{ py: 2 }}>
          <Typography variant="body1" paragraph>
            {t('pwa.description')}
          </Typography>

          {/* Mobile Section */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
              <span role="img" aria-label="Phone">
                📱
              </span>{' '}
              {t('pwa.mobile.title')}
            </Typography>

            {/* Android */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 1 }}>
                {t('pwa.mobile.android.title')}
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText primary={t('pwa.mobile.android.step1')} />
                </ListItem>
                <ListItem>
                  <ListItemText primary={t('pwa.mobile.android.step2')} />
                </ListItem>
                <ListItem>
                  <ListItemText primary={t('pwa.mobile.android.step3')} />
                </ListItem>
                <ListItem>
                  <ListItemText primary={t('pwa.mobile.android.step4')} />
                </ListItem>
              </List>
            </Box>

            {/* iPhone */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 500, mb: 1 }}>
                {t('pwa.mobile.iphone.title')}
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText primary={t('pwa.mobile.iphone.step1')} />
                </ListItem>
                <ListItem>
                  <ListItemText primary={t('pwa.mobile.iphone.step2')} />
                </ListItem>
                <ListItem>
                  <ListItemText primary={t('pwa.mobile.iphone.step3')} />
                </ListItem>
                <ListItem>
                  <ListItemText primary={t('pwa.mobile.iphone.step4')} />
                </ListItem>
              </List>
            </Box>
          </Box>

          {/* Desktop Section */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
              <span role="img" aria-label="Computer">
                🖥️
              </span>{' '}
              {t('pwa.desktop.title')}
            </Typography>
            <List dense>
              <ListItem>
                <ListItemText primary={t('pwa.desktop.step1')} />
              </ListItem>
              <ListItem>
                <ListItemText primary={t('pwa.desktop.step2')} />
              </ListItem>
              <ListItem>
                <ListItemText primary={t('pwa.desktop.step3')} />
              </ListItem>
              <ListItem>
                <ListItemText primary={t('pwa.desktop.step4')} />
              </ListItem>
            </List>
          </Box>

          {/* Conclusion */}
          <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 2 }}>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              <span role="img" aria-label="Check mark">
                ✅
              </span>{' '}
              {t('pwa.conclusion')}
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="primary">
          {t('welcome.understood')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
