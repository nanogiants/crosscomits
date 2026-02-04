import cn from 'classnames';
import React, { forwardRef, useRef } from 'react';
import {
  CropperProps,
  mergeRefs,
  ImageRestriction,
  FixedCropper,
  FixedCropperRef,
  FixedCropperSettings,
  StencilSize,
  DefaultSize,
} from 'react-advanced-cropper';

import { Wrapper } from './Wrapper';
import './TwitterCropper.scss';

export type TwitterCropperProps = Omit<
  CropperProps<FixedCropperSettings>,
  'stencilSize' | 'transitions' | 'imageRestriction' | 'aspectRatio'
> & {
  aspectRatio?: number;
  round?: boolean;
};

export const TwitterCropper = forwardRef((props: TwitterCropperProps, ref) => {
  const { className, stencilProps = {}, wrapperComponent, ...cropperProps } = props;

  const cropperRef = useRef<FixedCropperRef>(null);

  const WrapperComponent = wrapperComponent || Wrapper;

  const stencilSize: StencilSize = ({ boundary }) => {
    return {
      width: Math.min(boundary.width, boundary.height),
      height: Math.min(boundary.width, boundary.height) / (props.aspectRatio ?? 1),
    };
  };

  const defaultSize: DefaultSize = ({ imageSize }) => {
    return {
      width: Math.min(imageSize.width, imageSize.height),
      height: Math.min(imageSize.width, imageSize.height) / (props.aspectRatio ?? 1),
    };
  };

  return (
    <FixedCropper
      minWidth={150}
      minHeight={150}
      defaultSize={defaultSize}
      {...cropperProps}
      ref={mergeRefs([ref, cropperRef])}
      className={cn('twitter-cropper', className)}
      stencilProps={{
        ...stencilProps,
        previewClassName: cn(
          stencilProps.previewClassName,
          'twitter-cropper__preview',
          props.round ? 'twitter-cropper__preview--round' : '',
        ),
        overlayClassName: cn(stencilProps.overlayClassName, 'twitter-cropper__overlay'),
        movable: false,
        scalable: false,
        lines: {},
        handlers: {},
        aspectRatio: props.aspectRatio ?? 1,
      }}
      wrapperComponent={WrapperComponent}
      imageRestriction={ImageRestriction.stencil}
      stencilSize={stencilSize}
      transitions={false}
    />
  );
});
