/* eslint-disable @typescript-eslint/no-explicit-any */
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignJustifyIcon from '@mui/icons-material/FormatAlignJustify';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import ImageIcon from '@mui/icons-material/Image';
import LooksOneIcon from '@mui/icons-material/LooksOne';
import LooksTwoIcon from '@mui/icons-material/LooksTwo';
import { Stack, ToggleButton } from '@mui/material';
import isHotkey from 'is-hotkey';
import React, { FunctionComponent, useCallback, useMemo } from 'react';
import { createEditor, Descendant, Editor, Range, Element as SlateElement, Transforms } from 'slate';
import { withHistory } from 'slate-history';
import { Editable, RenderElementProps, RenderLeafProps, Slate, useSlate, withReact } from 'slate-react';

import { getMediaAlignment, InsertMediaUploadButton, isElementSelected } from './helpers';
import { deleteSelectedImage, Image, insertImageButtonEvent, withImages } from './image-plugin';
import { ImageElement } from './types';

const HOTKEYS: Record<string, string> = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+u': 'underline',
  'mod+`': 'code',
};

const LIST_TYPES = ['numbered-list', 'bulleted-list'];
const TEXT_ALIGN_TYPES = ['left', 'center', 'right', 'justify'];

interface Props {
  value: Descendant[];
  onChange?: (value: Descendant[]) => void;
  readonly?: boolean;
  style?: React.CSSProperties;
}

export const WysiwygEditor: FunctionComponent<Props> = ({ value, onChange, readonly, style }) => {
  const renderElement = useCallback((props: any) => <Element {...props} />, []);
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, []);

  const editor = useMemo(() => withImages(withHistory(withReact(createEditor()))), []);

  return (
    <div style={style}>
      <Slate editor={editor} initialValue={value} onChange={onChange}>
        {readonly ? null : (
          <Stack direction={'row'}>
            <MarkButton format="bold">
              <FormatBoldIcon />
            </MarkButton>
            <MarkButton format="italic">
              <FormatItalicIcon />
            </MarkButton>
            <MarkButton format="underline">
              <FormatUnderlinedIcon />
            </MarkButton>
            <BlockButton format="heading-one">
              <LooksOneIcon />
            </BlockButton>
            <BlockButton format="heading-two">
              <LooksTwoIcon />
            </BlockButton>
            <BlockButton format="block-quote">
              <FormatQuoteIcon />
            </BlockButton>
            <BlockButton format="numbered-list">
              <FormatListNumberedIcon />
            </BlockButton>
            <BlockButton format="bulleted-list">
              <FormatListBulletedIcon />
            </BlockButton>
            <BlockButton format="left">
              <FormatAlignLeftIcon />
            </BlockButton>
            <BlockButton format="center">
              <FormatAlignCenterIcon />
            </BlockButton>
            <BlockButton format="right">
              <FormatAlignRightIcon />
            </BlockButton>
            <BlockButton format="justify">
              <FormatAlignJustifyIcon />
            </BlockButton>
            <InsertMediaUploadButton
              format="image"
              onMouseDown={e => insertImageButtonEvent(e, editor)}
              icon={<ImageIcon color="secondary" />}
            />
          </Stack>
        )}

        <Editable
          readOnly={readonly ?? false}
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          placeholder="Enter some rich text…"
          spellCheck
          autoFocus
          onKeyDown={event => handleKeyDown(event as React.KeyboardEvent, editor)}
        />
      </Slate>
    </div>
  );
};

const handleKeyDown = async (event: React.KeyboardEvent, editor: Editor) => {
  // Handle image deletion with Backspace/Delete
  if (event.key === 'Backspace' || event.key === 'Delete') {
    const { selection } = editor;
    if (selection && Range.isCollapsed(selection)) {
      // Check if selection is on an image node
      const [imageNodeEntry, path] =
        Array.from(
          Editor.nodes(editor, {
            at: selection,
            match: n => SlateElement.isElement(n) && n.type === 'image',
          }),
        )[0] || [];
      if (imageNodeEntry) {
        event.preventDefault();
        try {
          await deleteSelectedImage(editor, imageNodeEntry, path);
        } catch (error) {
          console.error('Error deleting image:', error);
        }
        return;
      }
    }
  }

  for (const hotkey in HOTKEYS) {
    if (isHotkey(hotkey, event)) {
      event.preventDefault();
      const mark = HOTKEYS[hotkey];
      toggleMark(editor, mark);
    }
  }
};

const toggleBlock = (editor: Editor, format: string) => {
  const isActive = isBlockActive(editor, format, TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type');
  const isList = LIST_TYPES.includes(format);

  Transforms.unwrapNodes(editor, {
    match: n => !Editor.isEditor(n) && SlateElement.isElement(n) && LIST_TYPES.includes(n.type) && !TEXT_ALIGN_TYPES.includes(format),
    split: true,
  });
  let newProperties: Partial<SlateElement>;
  if (TEXT_ALIGN_TYPES.includes(format)) {
    // Always set align property, even for images
    newProperties = {
      align: isActive ? undefined : format,
    };
    Transforms.setNodes<SlateElement>(editor, newProperties, {
      match: n => {
        return SlateElement.isElement(n) && Editor.isBlock(editor, n);
      },
    });
    return;
  } else {
    newProperties = {
      type: isActive ? 'paragraph' : isList ? 'list-item' : format,
    } as any;
  }
  Transforms.setNodes<SlateElement>(editor, newProperties);

  if (!isActive && isList) {
    const block = { type: format, children: [] } as any;
    Transforms.wrapNodes(editor, block);
  }
};

const toggleMark = (editor: Editor, format: string) => {
  const isActive = isMarkActive(editor, format);

  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

const isBlockActive = (editor: Editor, format: string, blockType = 'type') => {
  const { selection } = editor;
  if (!selection) return false;

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: n => !Editor.isEditor(n) && SlateElement.isElement(n) && (n as any)[blockType] === format,
    }),
  );

  return !!match;
};

const isMarkActive = (editor: Editor, format: string) => {
  const marks = Editor.marks(editor);
  return marks ? (marks as any)[format] === true : false;
};

const Element = ({ attributes, children, element }: RenderElementProps) => {
  const style = (element as any).align ? { textAlign: (element as any).align } : {};
  switch (element.type) {
    case 'block-quote':
      return (
        <blockquote style={style} {...attributes}>
          {children}
        </blockquote>
      );
    case 'bulleted-list':
      return (
        <ul style={style} {...attributes}>
          {children}
        </ul>
      );
    case 'heading-one':
      return (
        <h1 style={style} {...attributes}>
          {children}
        </h1>
      );
    case 'heading-two':
      return (
        <h2 style={style} {...attributes}>
          {children}
        </h2>
      );
    case 'list-item':
      return (
        <li style={style} {...attributes}>
          {children}
        </li>
      );
    case 'numbered-list':
      return (
        <ol style={style} {...attributes}>
          {children}
        </ol>
      );
    case 'image': {
      const imageStyle = getMediaAlignment(element);
      return <Image style={imageStyle} attributes={attributes} children={children} element={element as ImageElement} />;
    }
    default:
      return (
        <p style={style} {...attributes}>
          {children}
        </p>
      );
  }
};

const Leaf = ({ attributes, children, leaf }: RenderLeafProps) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>;
  }

  if (leaf.code) {
    children = <code>{children}</code>;
  }

  if (leaf.italic) {
    children = <em>{children}</em>;
  }

  if (leaf.underline) {
    children = <u>{children}</u>;
  }

  return <span {...attributes}>{children}</span>;
};

const BlockButton = ({ format, children }: { format: string; children: React.ReactNode }) => {
  const editor = useSlate();
  const disabled = isElementSelected(editor, 'image') && !TEXT_ALIGN_TYPES.includes(format);
  return (
    <ToggleButton
      value={format}
      selected={isBlockActive(editor, format, TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type')}
      onMouseDown={event => {
        event.preventDefault();
        toggleBlock(editor, format);
      }}
      disabled={disabled}>
      {children}
    </ToggleButton>
  );
};

const MarkButton = ({ format, children }: { format: string; children: React.ReactNode }) => {
  const editor = useSlate();
  const disabled = isElementSelected(editor, 'image');
  return (
    <ToggleButton
      value={format}
      selected={isMarkActive(editor, format)}
      onMouseDown={event => {
        event.preventDefault();
        toggleMark(editor, format);
      }}
      disabled={disabled}>
      {children}
    </ToggleButton>
  );
};

export default WysiwygEditor;
