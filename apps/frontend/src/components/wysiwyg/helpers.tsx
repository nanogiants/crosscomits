import { Button } from '@mui/material';
import { CSSProperties, FunctionComponent } from 'react';
import { Editor, Element, Transforms } from 'slate';
import { RenderElementProps } from 'slate-react';

import { CustomEditor, ParagraphElement } from './types';

export interface MediaProps extends RenderElementProps {
  style?: React.CSSProperties;
}

export const InsertMediaUploadButton: FunctionComponent<{
  format: string;
  onMouseDown: (event: React.MouseEvent<HTMLButtonElement>) => void;
  icon: React.ReactNode;
}> = ({ format, onMouseDown, icon }) => {
  return (
    <Button
      value={format}
      variant="outlined"
      size="medium"
      sx={{
        border: '1px solid rgba(0, 0, 0, 0.12)',
        minWidth: '48px',
        width: '48px',
        transition: 'background 0.2s',
        '&:hover': {
          backgroundColor: 'rgba(0, 0, 0, 0.04)',
          borderColor: 'rgba(0, 0, 0, 0.12)',
        },
      }}
      onMouseDown={onMouseDown}>
      {icon}
    </Button>
  );
};

export const insertNewParagraphAfterElementAndMoveSelectionThere = (editor: CustomEditor) => {
  // Insert a new paragraph after the media item and move selection there
  const paragraph: ParagraphElement = {
    type: 'paragraph',
    children: [{ text: '' }],
  };
  Transforms.insertNodes(editor, paragraph);

  // Move selection to the new paragraph
  const { selection } = editor;
  if (selection) {
    const [lastNodeEntry] = Array.from(
      Editor.nodes(editor, {
        at: [],
        match: n => Element.isElement(n) && n.type === 'paragraph',
        reverse: true,
      }),
    );
    if (lastNodeEntry) {
      const [, lastPath] = lastNodeEntry;
      Transforms.select(editor, Editor.start(editor, lastPath));
    }
  }
};

export const isElementSelected = (editor: Editor, type: string): boolean => {
  const { selection } = editor;
  if (!selection) return false;

  const [node] = Array.from(
    Editor.nodes(editor, {
      at: selection,
      match: n => Element.isElement(n) && n.type === type,
    }),
  );
  return !!node;
};

export const getMediaAlignment = (element: Element): CSSProperties => {
  let mediaStyle: CSSProperties = {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const align = (element as any).align;
  if (align) {
    if (align === 'justify') {
      mediaStyle = { float: 'unset' };
    } else if (align === 'center') {
      mediaStyle = { justifySelf: 'center' };
    } else {
      mediaStyle = {
        float: align,
      };
    }
  }
  return mediaStyle;
};
