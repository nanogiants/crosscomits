import { CloudOff as OfflineIcon, Wifi as OnlineIcon } from '@mui/icons-material';
import { Alert, Collapse, IconButton } from '@mui/material';
import { FunctionComponent, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useIsOnline } from '../hooks/useIsOnline';

export const NetworkStatusIndicator: FunctionComponent = () => {
  const { t } = useTranslation();
  const isOnline = useIsOnline();
  const [showOfflineAlert, setShowOfflineAlert] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setShowOfflineAlert(true);
      setWasOffline(true);
    } else if (wasOffline) {
      // Show "back online" message briefly
      setShowOfflineAlert(true);
      const timer = setTimeout(() => {
        setShowOfflineAlert(false);
        setWasOffline(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline]);

  const handleDismiss = () => {
    setShowOfflineAlert(false);
  };

  return (
    <Collapse in={showOfflineAlert}>
      <Alert
        severity={isOnline ? 'success' : 'warning'}
        icon={isOnline ? <OnlineIcon /> : <OfflineIcon />}
        action={
          <IconButton aria-label="close" color="inherit" size="small" onClick={handleDismiss}>
            ×
          </IconButton>
        }
        sx={{
          position: 'fixed',
          top: 16,
          left: 16,
          right: 16,
          zIndex: theme => theme.zIndex.snackbar,
          maxWidth: 400,
          margin: '0 auto',
        }}>
        {isOnline ? t('network.backOnline') : t('network.offline')}
      </Alert>
    </Collapse>
  );
};
