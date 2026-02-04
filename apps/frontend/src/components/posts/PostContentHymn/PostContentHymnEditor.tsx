import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton, Stack } from '@mui/material';
import { FunctionComponent, useEffect, useState } from 'react';

import { HymnContent } from '../../../services/api/posts';

import PostContentHymnEdit from './edit/PostContentHymnEdit';
import { HymnContentEdit } from './edit/props';

interface Props {
  contents: HymnContent[];
  onChange: (content: HymnContent[]) => void;
  style?: React.CSSProperties;
}

const defaultContent: HymnContentEdit = {
  type: 'hymn',
  value: null,
};

export const PostContentHymnEditor: FunctionComponent<Props> = ({ contents, onChange }) => {
  const [internalContent, setInternalContent] = useState<HymnContentEdit>(contents[0] || defaultContent);

  useEffect(() => {
    if (internalContent.value !== null) {
      onChange([internalContent] as HymnContent[]);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [internalContent]);

  return (
    <Stack>
      <Stack
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          flexDirection: 'row',
          gap: '16px',
        }}>
        <div
          style={{
            flex: 1,
          }}>
          <PostContentHymnEdit
            content={internalContent}
            onChange={newContent => {
              setInternalContent(newContent);
            }}
          />
        </div>

        <IconButton
          sx={{
            height: 'fit-content',
          }}
          onClick={() => {
            setInternalContent(defaultContent);
            onChange([]);
          }}>
          <DeleteIcon />
        </IconButton>
      </Stack>
    </Stack>
  );
};
