import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { styled } from '@mui/system';
import { ChangeEvent, FunctionComponent, useMemo, useRef, useState } from 'react';
import { FixedCropperRef } from 'react-advanced-cropper';

import 'react-advanced-cropper/dist/style.css';
import ImageUploadPlaceholder from '../../assets/image-upload-placeholder.svg';

import { TwitterCropper } from './twitter/TwitterCropper';

interface Props {
  open: boolean;
  onClose: () => void;
  onChange: (src: string) => void;
  aspectRatio?: number;
  round?: boolean;
}

export const ImageUploadModal: FunctionComponent<Props> = ({ open, onClose, onChange, aspectRatio, round }) => {
  const [imageSource, setImageSource] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const usedAspectRatio = useMemo(() => {
    return aspectRatio ?? 4 / 3;
  }, [aspectRatio]);

  const cropperRef = useRef<FixedCropperRef>(null);

  const onSave = () => {
    const canvas = cropperRef.current?.getCanvas();
    if (!canvas) {
      return;
    }
    const dataURL = canvas.toDataURL();
    onChange(dataURL);
    close();
  };

  const onHiddenFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target?.files?.[0]) {
      setImageSource(URL.createObjectURL(event.target.files[0]));
    }
  };

  const close = () => {
    setImageSource(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={close} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description">
      <DialogTitle>Bild bearbeiten</DialogTitle>
      <DialogContent>
        {!imageSource ? (
          <ImageUploadContainer
            height={300}
            width={500}
            style={{
              backgroundColor: '#AAAAAA8F',
              cursor: 'pointer',
            }}
            onClick={() => {
              fileInputRef.current?.click();
            }}>
            <img src={ImageUploadPlaceholder} alt=""></img>
            <Typography variant="body1">Bild auswählen</Typography>
            <input
              style={{
                display: 'none',
              }}
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={onHiddenFileInput}
            />
          </ImageUploadContainer>
        ) : (
          <TwitterCropper ref={cropperRef} src={imageSource} aspectRatio={usedAspectRatio} round={round} />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Schließen</Button>
        <Button
          disabled={!imageSource}
          onClick={() => {
            onSave();
          }}>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ImageUploadContainer = styled(Box)(({ width, height }: { width: number; height: number }) => {
  return {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: `${width}px`,
    height: `${height}px`,
    border: '1px dashed black',
  };
});
