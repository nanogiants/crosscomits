import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { FunctionComponent } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  onCompleteRegistration: () => void;
}

export const TermsAndConditionsModal: FunctionComponent<Props> = ({ open, onClose, onCompleteRegistration }) => {
  return (
    <Dialog open={open} onClose={onClose} aria-labelledby="terms-dialog-title" aria-describedby="terms-dialog-description">
      <DialogTitle>Terms & Conditions</DialogTitle>
      <DialogContent>
        <Typography variant="body1">TBD...</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Abbrechen</Button>
        <Button
          variant="contained"
          onClick={() => {
            onCompleteRegistration();
          }}>
          Akzeptieren & Registrierung abschließen
        </Button>
      </DialogActions>
    </Dialog>
  );
};
