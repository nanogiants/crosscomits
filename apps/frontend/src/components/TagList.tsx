import { Chip, Stack } from '@mui/material';
import { FunctionComponent } from 'react';

import { Tag } from '../services/api/posts';

interface Props {
  tags: Tag[];
}
export const TagList: FunctionComponent<Props> = ({ tags }) => {
  if (!tags || tags.length === 0) {
    return null;
  }
  return (
    <Stack direction="row" spacing={1}>
      {tags.map((tag, index) => (
        <Chip key={tag.name + index} label={tag.name} size="small" />
      ))}
    </Stack>
  );
};
