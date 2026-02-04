import AddLinkIcon from '@mui/icons-material/AddLinkOutlined';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  OutlinedInputProps,
  Stack,
  styled,
  TextField,
  TextFieldProps,
  Typography,
} from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { FunctionComponent, useState } from 'react';

interface Props {
  subject: string;
  link: string;
  onAbort: () => void;
  onCopyLink: () => void;
  articleForSubject?: 'den' | 'die' | 'das';
}

export const ShareDialog: FunctionComponent<Props> = ({ subject, link, onAbort, onCopyLink, articleForSubject = 'das' }) => {
  const putLinkToClipboard = () => {
    navigator.clipboard.writeText(link);
  };
  const copyLink = () => {
    putLinkToClipboard();
    onCopyLink();
  };
  const [showQRCode, setShowQRCode] = useState(false);
  return (
    <Dialog open={true} onClose={onAbort}>
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between">
          <Typography variant="h6">{subject} teilen</Typography>
          <Button onClick={() => setShowQRCode(true)} variant="outlined" sx={{ width: '155px' }}>
            QR-Code anzeigen
          </Button>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1">
          Teile {articleForSubject} {subject} mit Freunden. Einfach Link kopieren und verschicken.
        </Typography>
        <br />
        <ShareTextField value={link} fullWidth variant="filled" disabled size="medium" onClick={putLinkToClipboard} />
      </DialogContent>
      <DialogActions sx={{ padding: '8px 24px' }}>
        <Button onClick={onAbort} variant="outlined">
          Abbrechen
        </Button>
        <Button onClick={copyLink} variant="contained" autoFocus>
          Link kopieren
        </Button>
      </DialogActions>
      {showQRCode && (
        <Dialog open={showQRCode} onClose={() => setShowQRCode(false)}>
          <QRCodeSVG value={link} level="H" size={300} marginSize={1} />
        </Dialog>
      )}
    </Dialog>
  );
};

const ShareTextField = styled((props: TextFieldProps) => (
  <TextField InputProps={{ startAdornment: <AddLinkIcon /> } as Partial<OutlinedInputProps>} {...props} />
))(({ theme }) => ({
  '& .MuiFilledInput-root.Mui-disabled': {
    overflow: 'hidden',
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    cursor: 'pointer',
  },
  '& .MuiFilledInput-input.Mui-disabled': {
    padding: ' 16px 12px 16px 8px',
    cursor: 'pointer',
    color: theme.palette.text.secondary,
  },
}));
