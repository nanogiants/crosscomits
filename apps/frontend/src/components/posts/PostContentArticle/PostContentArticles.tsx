import { Stack } from '@mui/material';
import { FunctionComponent } from 'react';

import { ArticleContent } from '../../../services/api/posts';

import { PostContentArticleLive } from './live/PostContentArticleLive';

interface Props {
  contents: ArticleContent[];
}

export const PostContentArticles: FunctionComponent<Props> = ({ contents }) => {
  return (
    <Stack gap="24px">
      {contents.map((content, index) => {
        return <PostContentArticleLive key={index} content={content} />;
      })}
    </Stack>
  );
};
