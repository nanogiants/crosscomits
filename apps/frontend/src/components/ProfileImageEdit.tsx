import { styled } from '@mui/material';
import { FunctionComponent, useState } from 'react';

import ProfileImagePlaceholder from '../assets/profile-image-placeholder.svg';

import { ImageUploadModal } from './imagecropper/ImageUploadModal';

interface Props {
  src: string | null;
  onChange: (src: string) => void;
}
export const ProfileImageEdit: FunctionComponent<Props> = ({ src, onChange }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ImageContainer
        onClick={() => {
          setOpen(true);
        }}>
        {<img src={src ?? ProfileImagePlaceholder} alt="hero-image" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      </ImageContainer>
      <ImageUploadModal
        aspectRatio={1}
        round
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
  width: '168px',
  height: '168px',
  cursor: 'pointer',
  borderRadius: '50%',
  overflow: 'hidden',
}));
