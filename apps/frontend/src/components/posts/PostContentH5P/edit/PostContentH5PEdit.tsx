import { Stack, Typography } from '@mui/material';
import React from 'react';

interface Props {
  title: string;
  contentId: string;
}

export const PostContentH5PEdit: React.FC<Props> = ({ title, contentId }) => {
  return (
    <Stack>
      <Typography>H5P Content</Typography>
      <Typography>Title: {title}</Typography>
      <Typography>ContentId: {contentId}</Typography>
    </Stack>
  );
};

export default PostContentH5PEdit;
