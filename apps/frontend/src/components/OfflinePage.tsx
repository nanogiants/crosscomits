import { CloudOff as OfflineIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { Box, Button, Container, Typography, useTheme } from '@mui/material';
import { FunctionComponent } from 'react';
import { useTranslation } from 'react-i18next';

import { useIsOnline } from '../hooks/useIsOnline';

interface Props {
  onRetry?: () => void;
}

export const OfflinePage: FunctionComponent<Props> = ({ onRetry }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isOnline = useIsOnline();

  const handleRetry = () => {
    if (isOnline) {
      window.location.reload();
    } else if (onRetry) {
      onRetry();
    }
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          textAlign: 'center',
          py: 4,
        }}>
        <OfflineIcon
          sx={{
            fontSize: 80,
            color: theme.palette.grey[400],
            mb: 3,
          }}
        />

        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          {t('offline.title')}
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: '400px' }}>
          {t('offline.description')}
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' }}>
          <Button variant="contained" startIcon={<RefreshIcon />} onClick={handleRetry} size="large" sx={{ minWidth: 160 }}>
            {isOnline ? t('offline.reload') : t('offline.retry')}
          </Button>

          <Typography variant="body2" color="text.secondary">
            {isOnline ? t('offline.backOnline') : t('offline.checkConnection')}
          </Typography>
        </Box>

        <Box sx={{ mt: 4, p: 3, backgroundColor: theme.palette.grey[50], borderRadius: 2, maxWidth: '400px' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            {t('offline.features.title')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('offline.features.description')}
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};
