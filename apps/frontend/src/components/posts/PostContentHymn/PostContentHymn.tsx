import { Stack } from '@mui/material';
import { FunctionComponent } from 'react';

import { HymnContent } from '../../../services/api/posts';

import { PostContentHymnLive } from './live/PostContentHymnLive';

interface Props {
  contents: HymnContent[];
}

export const PostContentHymn: FunctionComponent<Props> = ({ contents }) => {
  const hymn = contents[0];
  if (!hymn) {
    return null;
  }
  return (
    <Stack>
      <PostContentHymnLive content={hymn} />
    </Stack>
  );
};
