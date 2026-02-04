import { Link, Typography } from '@mui/material';
import React from 'react';

import { ArticleLinkContent } from '../../../../services/api/posts';

interface Props {
  content: ArticleLinkContent;
}

export const PostContentArticleLinkLive: React.FC<Props> = ({ content }) => {
  return (
    <div>
      <Typography variant="body1" fontWeight={500}>
        {content.value.prefix}
        <Link href={content.value.link} target="_blank" rel="noopener noreferrer">
          {content.value.link}
        </Link>
      </Typography>
    </div>
  );
};

export default PostContentArticleLinkLive;
