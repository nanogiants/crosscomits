import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton, Stack } from '@mui/material';
import { FunctionComponent, useEffect, useState } from 'react';

import { ArticleContent } from '../../../services/api/posts';
import { removeAt, replaceAt } from '../../../utils/array';

import { PostContentAddMenu } from './edit/PostContentAddMenu';
import { PostContentArticleEdit } from './edit/PostContentArticleEdit';
import { ArticleContentEdit } from './edit/props';

interface Props {
  contents: ArticleContent[];
  onChange: (content: ArticleContent[]) => void;
  style?: React.CSSProperties;
}

export const PostContentArticlesEditor: FunctionComponent<Props> = ({ contents, onChange, style }) => {
  const [internalContents, setInternalContents] = useState<ArticleContentEdit[]>(contents);

  useEffect(() => {
    if (internalContents.every(c => c.value !== null)) {
      onChange(internalContents as ArticleContent[]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [internalContents]);

  useEffect(() => {
    setInternalContents(contents);
  }, [contents]);

  return (
    <Stack gap="32px">
      <Stack gap="24px">
        {internalContents.map((content, index) => {
          return (
            <Stack
              key={index}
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
                <PostContentArticleEdit
                  content={content}
                  onChange={newContent => {
                    setInternalContents(replaceAt(contents, index, newContent));
                  }}
                />
              </div>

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
      <PostContentAddMenu
        onAdd={v => {
          setInternalContents([
            ...internalContents,
            {
              type: v,
              value: null,
            },
          ]);
        }}></PostContentAddMenu>
    </Stack>
  );
};
