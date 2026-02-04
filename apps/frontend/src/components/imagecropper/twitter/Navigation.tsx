import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import { Slider, styled } from '@mui/material';
import { FC } from 'react';

interface Props {
  zoom: number;
  onZoom: (value: number) => void;
  disabled?: boolean;
}

export const Navigation: FC<Props> = ({ disabled, onZoom, zoom }) => {
  return (
    <TwitterCropperNavigation>
      <TwitterCropperNavigationWrapper>
        <ZoomOutIcon color="primary" />
        <Slider disabled={disabled} min={0} max={1} step={0.0001} value={zoom} onChange={(_, v) => onZoom(v as number)} />
        <ZoomInIcon color="primary" />
      </TwitterCropperNavigationWrapper>
    </TwitterCropperNavigation>
  );
};

const TwitterCropperNavigation = styled('div')(() => ({
  display: 'flex',
  width: '100%',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '10px 0',
}));

const TwitterCropperNavigationWrapper = styled('div')(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  width: '100%',
}));
