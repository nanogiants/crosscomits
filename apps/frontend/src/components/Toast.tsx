import { Alert, Snackbar } from '@mui/material';
import { forwardRef, useImperativeHandle, useState } from 'react';

export interface ToastHandle {
  showNotification: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void;
}

export const Toast = forwardRef<ToastHandle>((_, ref) => {
  useImperativeHandle(ref, () => ({
    showNotification,
  }));
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');
  const [showAlert, setShowAlert] = useState(false);

  const showNotification = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setShowAlert(true);
  };

  return (
    <Snackbar open={showAlert} autoHideDuration={6000} onClose={() => setShowAlert(false)}>
      <Alert onClose={() => setShowAlert(false)} severity={alertSeverity} sx={{ width: '100%' }}>
        {alertMessage}
      </Alert>
    </Snackbar>
  );
});
