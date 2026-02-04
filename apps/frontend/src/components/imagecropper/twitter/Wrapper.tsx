import { styled } from '@mui/material';
import { getAbsoluteZoom, getZoomFactor } from 'advanced-cropper/extensions/absolute-zoom';
import React, { CSSProperties, FC, PropsWithChildren } from 'react';
import { CropperRef, CropperFade } from 'react-advanced-cropper';

import { Navigation } from './Navigation';

interface Props extends PropsWithChildren {
  cropper: CropperRef;
  className?: string;
  style?: CSSProperties;
}

export const Wrapper: FC<Props> = ({ cropper, children, className }) => {
  const state = cropper.getState();

  const settings = cropper.getSettings();

  const absoluteZoom = getAbsoluteZoom(state, settings);

  const onZoom = (value: number, transitions?: boolean) => {
    if (cropper) {
      cropper.zoomImage(getZoomFactor(state, settings, value), {
        transitions: !!transitions,
      });
    }
  };

  return (
    <CropperFade visible={state && cropper.isLoaded()}>
      <StyledTwitterCropperWrapperContent>{children}</StyledTwitterCropperWrapperContent>
      <StyledTwitterCropperWrapperNavigation>
        <Navigation zoom={absoluteZoom} onZoom={onZoom} />
      </StyledTwitterCropperWrapperNavigation>
    </CropperFade>
  );
};

const StyledTwitterCropperWrapperContent = styled('div')(() => {
  return {
    display: 'flex',
    height: '100%',
    minHeight: '0',
    overflow: 'hidden',
  };
});

const StyledTwitterCropperWrapperNavigation = styled('div')(() => {
  return {
    display: 'flex',
    alignItems: 'center',
    maxWidth: '400px',
    width: '100%',
    margin: '0 auto',
  };
});
