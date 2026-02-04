import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box } from '@mui/material';
import { FunctionComponent } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const WelcomeModal: FunctionComponent<Props> = ({ open, onClose }) => {
  const { t } = useTranslation();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="welcome-dialog-title"
      aria-describedby="welcome-dialog-description"
      maxWidth="md"
      fullWidth>
      <DialogTitle id="welcome-dialog-title">
        {t('welcome.title')}{' '}
        <span role="img" aria-label="Winkende Hand">
          👋
        </span>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ py: 2 }}>
          <Typography variant="body1" paragraph>
            {t('welcome.subtitle')}{' '}
            <span role="img" aria-label="Schild">
              🛡️
            </span>
          </Typography>
          <Typography variant="body1" paragraph>
            {t('welcome.introduction')}
            <br />
            {t('welcome.audience')}
            <br />
            {t('welcome.callToAction')}{' '}
            <span role="img" aria-label="Glühbirne">
              💡
            </span>
            <span role="img" aria-label="Globus">
              🌐
            </span>
          </Typography>
          <Typography variant="body1" paragraph>
            {t('welcome.tooltipExplanation')}
          </Typography>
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
