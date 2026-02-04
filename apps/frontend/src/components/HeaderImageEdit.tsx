import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { IconButton, styled } from '@mui/material';
import { FunctionComponent, useState } from 'react';

import ImageUploadPlaceholder from '../assets/image-upload-placeholder.svg';
import theme from '../theme';

import { ImageUploadModal } from './imagecropper/ImageUploadModal';

interface Props {
  src: string | null;
  onChange: (src: string) => void;
}
export const HeaderImageEdit: FunctionComponent<Props> = ({ src, onChange }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ImageContainer>
        <PlaceholderContainer>
          {src ? (
            <img src={src} alt="hero-image" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <img src={ImageUploadPlaceholder} alt=""></img>
          )}

          <StyledIconButton
            onClick={() => {
              setOpen(true);
            }}>
            <EditOutlinedIcon
              sx={{
                color: theme.palette.primary.contrastText,
              }}
            />
          </StyledIconButton>
        </PlaceholderContainer>
      </ImageContainer>
      <ImageUploadModal
        aspectRatio={7 / 2}
        onChange={onChange}
        open={open}
        onClose={() => {
          setOpen(false);
        }}
      />
    </>
  );
};

const ImageContainer = styled('div')(() => ({
  position: 'relative',
  width: '100%',
  height: '240px',
  border: '1px dashed #E0E0E0',
}));

const PlaceholderContainer = styled('div')(() => ({
  position: 'relative',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100%',
  width: '100%',
  backgroundColor: '#0000008F',
}));

const StyledIconButton = styled(IconButton)({
  position: 'absolute',
  right: '8px',
  bottom: '8px',
  cursor: 'pointer',
});
