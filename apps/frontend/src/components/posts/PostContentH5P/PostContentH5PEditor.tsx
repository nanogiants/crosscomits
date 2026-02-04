import DeleteIcon from '@mui/icons-material/Delete';
import { CircularProgress, IconButton, Stack } from '@mui/material';
import { FunctionComponent, useEffect, useState } from 'react';

import { apiService } from '../../../services/api';
import { GetAllH5PContentResponseDTO } from '../../../services/api/h5p';
import { H5PContent } from '../../../services/api/posts';
import { removeAt } from '../../../utils/array';

import { PostContentH5PAddMenu } from './edit/PostContentH5PAddMenu';
import PostContentH5PEdit from './edit/PostContentH5PEdit';

interface Props {
  contents: H5PContent[];
  onChange: (content: H5PContent[]) => void;
  style?: React.CSSProperties;
}

export const PostContentH5PEditor: FunctionComponent<Props> = ({ contents, onChange }) => {
  const [internalContents, setInternalContents] = useState<H5PContent[]>(contents);

  const [loaded, setLoaded] = useState(false);
  const [h5pContents, setH5pContents] = useState<GetAllH5PContentResponseDTO[]>([]);

  const load = async () => {
    setLoaded(false);
    const contents = await apiService.h5p.list();
    setH5pContents(contents);
    setLoaded(true);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (internalContents.every(c => c.value !== null)) {
      onChange(internalContents as H5PContent[]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [internalContents]);

  useEffect(() => {
    setInternalContents(contents);
  }, [contents]);

  if (!loaded) {
    return <CircularProgress color="inherit" />;
  }

  const findH5PContent = (contentId: string) => {
    return h5pContents.find(c => c.contentId === contentId);
  };

  return (
    <Stack gap="32px">
      <Stack gap="24px">
        {internalContents.map((content, index) => {
          const c = findH5PContent(content.value.h5p.contentId);
          if (!c) {
            return null;
          }
          return (
            <Stack
              key={index}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                flexDirection: 'row',
                gap: '16px',
              }}>
              <PostContentH5PEdit title={c.title} contentId={c.contentId}></PostContentH5PEdit>

              <IconButton
                sx={{
                  height: 'fit-content',
                }}
                onClick={() => {
                  setInternalContents(removeAt(contents, index));
                }}>
                <DeleteIcon />
              </IconButton>
            </Stack>
          );
        })}
      </Stack>
      <PostContentH5PAddMenu
        options={h5pContents}
        onAdd={contentId => {
          setInternalContents([
            ...internalContents,
            {
              type: 'h5p',
              value: {
                h5p: {
                  contentId,
                },
              },
            },
          ]);
        }}></PostContentH5PAddMenu>
    </Stack>
  );
};
