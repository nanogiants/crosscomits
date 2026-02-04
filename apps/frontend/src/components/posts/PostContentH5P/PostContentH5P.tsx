import { Stack } from '@mui/material';
import { FunctionComponent } from 'react';

import { H5PContent } from '../../../services/api/posts';

import PostContentH5PLive from './live/PostContentH5PLive';

interface Props {
  contents: H5PContent[];
}

export const PostContentH5P: FunctionComponent<Props> = ({ contents }) => {
  return (
    <Stack gap="24px">
      {contents.map((content, index) => {
        return <PostContentH5PLive key={index} content={content} />;
      })}
    </Stack>
  );
};
