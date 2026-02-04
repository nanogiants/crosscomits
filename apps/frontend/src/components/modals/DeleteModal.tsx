import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';
import { FunctionComponent } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  title: string;
  body: string;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteModal: FunctionComponent<Props> = ({ title, body, open, onClose, onConfirm }) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={onClose} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography variant="body1">{body}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.close')}</Button>
        <Button
          onClick={() => {
            onConfirm();
          }}>
          {t('common.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
