import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, IconButton, Stack } from '@mui/material';
import { Fragment, PropsWithChildren, ReactNode, useEffect, useRef, useState } from 'react';

export interface HorizontalListProps<T> extends PropsWithChildren {
  items: T[];
  renderItem: (item: T) => ReactNode;
}

export default function HorizontalList<T>(props: HorizontalListProps<T>) {
  const scrollBoxRef = useRef<HTMLDivElement>(null);

  const [showLeftScrollButton, setShowLeftScrollButton] = useState(false);
  const [showRightScrollButton, setShowRightScrollButton] = useState(false);

  const scrollToLeft = () => {
    if (scrollBoxRef.current) {
      scrollBoxRef.current.scrollBy({
        left: -348,
        behavior: 'smooth',
      });
    }
  };

  const scrollToRight = () => {
    if (scrollBoxRef.current) {
      scrollBoxRef.current.scrollBy({
        left: 348,
        behavior: 'smooth',
      });
    }
  };

  const handleLeftScrollButtonVisibility = () => {
    if (scrollBoxRef.current) {
      setShowLeftScrollButton(!(scrollBoxRef.current.scrollLeft <= 50));
    }
  };

  const handleRightScrollButtonVisibility = () => {
    if (scrollBoxRef.current) {
      setShowRightScrollButton(!(scrollBoxRef.current.scrollLeft + scrollBoxRef.current.clientWidth >= scrollBoxRef.current.scrollWidth));
    }
  };

  const onHorizontalListScroll = () => {
    handleLeftScrollButtonVisibility();
    handleRightScrollButtonVisibility();
  };

  useEffect(() => {
    handleRightScrollButtonVisibility();
  }, [props.items.length]);
  return (
    <Stack ref={scrollBoxRef} onScroll={onHorizontalListScroll} direction="row" gap="32px" overflow="auto" paddingBottom="8px">
      {props.items.map((item, index) => (
        <Fragment key={index}>{props.renderItem(item)}</Fragment>
      ))}
      {showLeftScrollButton && (
        <Box
          sx={{
            position: 'absolute',
            left: '32px',
            height: 'calc(100% - 60px)',
            display: {
              xs: 'none',
              md: 'flex',
            },
            alignItems: 'center',
          }}>
          <IconButton
            sx={{
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '100px',
              backgroundColor: 'primary.focusVisible',
            }}
            onClick={scrollToLeft}
            aria-label="Nach links scrollen">
            <ChevronLeftIcon />
          </IconButton>
        </Box>
      )}
      {showRightScrollButton && (
        <Box
          sx={{
            position: 'absolute',
            right: '8px',
            height: 'calc(100% - 60px)',
            display: {
              xs: 'none',
              md: 'flex',
            },
            alignItems: 'center',
          }}>
          <IconButton
            sx={{
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '100px',
              backgroundColor: 'primary.focusVisible',
            }}
            onClick={scrollToRight}
            aria-label="Nach rechts scrollen">
            <ChevronRightIcon />
          </IconButton>
        </Box>
      )}
    </Stack>
  );
}
