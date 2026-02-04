import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';
import { FunctionComponent } from 'react';

interface Props {
  title: string;
  body: string;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const PromptModal: FunctionComponent<Props> = ({ title, body, open, onClose, onConfirm }) => {
  return (
    <Dialog open={open} onClose={onClose} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography variant="body1">{body}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Schließen</Button>
        <Button
          onClick={() => {
            onConfirm();
          }}>
          Löschen
        </Button>
      </DialogActions>
    </Dialog>
  );
};
