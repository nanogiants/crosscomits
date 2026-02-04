import DeleteIcon from '@mui/icons-material/Delete';
import { Button } from '@mui/material';
import React from 'react';
import { Editor, Path, Transforms } from 'slate';
import { ReactEditor, useFocused, useSelected, useSlateStatic } from 'slate-react';

import { apiService } from '../../services/api';

import { insertNewParagraphAfterElementAndMoveSelectionThere, MediaProps } from './helpers';
import { CustomEditor, ImageElement } from './types';

export const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png'];

export const Image = ({ style, attributes, children, element }: MediaProps) => {
  const { url } = element as ImageElement;
  const editor = useSlateStatic();
  const path = ReactEditor.findPath(editor, element);
  const selected = useSelected();
  const focused = useFocused();

  return (
    <div style={style} {...attributes}>
      {children}
      <div contentEditable={false} style={{ position: 'relative' }}>
        <img
          src={url}
          style={{ display: 'block', maxWidth: '100%', maxHeight: '20em', boxShadow: selected && focused ? '0 0 0 3px #B4D5FF' : 'none' }}
          alt=""
        />
        <Button
          component="span"
          variant="outlined"
          onMouseDown={deleteSelectedImage.bind(null, editor, element as ImageElement, path)}
          sx={{
            display: selected && focused ? 'inline' : 'none',
            position: 'absolute',
            top: '0.5em',
            left: '0.5em',
            backgroundColor: 'white',
            textAlign: 'center',
          }}>
          <DeleteIcon />
        </Button>
      </div>
    </div>
  );
};

export const insertImageButtonEvent = (event: React.MouseEvent<HTMLButtonElement>, editor: Editor) => {
  event.preventDefault();
  // Open choose File
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.onchange = async e => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      try {
        const url = await apiService.image.uploadImage(file as File);
        if (isImageUrl(url)) {
          insertImage(editor, url);
        } else {
          console.error('Uploaded file is not a valid image URL:', url);
          await apiService.image.deleteImage(url);
        }
      } catch (error) {
        console.error('Error uploading image:', error);
      }
    }
  };
  fileInput.click();
};

export const insertImage = (editor: CustomEditor, url: string) => {
  const image: ImageElement = { type: 'image', url, children: [{ text: '' }] };
  Transforms.insertNodes(editor, image);
  insertNewParagraphAfterElementAndMoveSelectionThere(editor);
};

export const withImages = (editor: CustomEditor) => {
  const { insertData, isVoid } = editor;

  editor.isVoid = element => {
    return element.type === 'image' ? true : isVoid(element);
  };

  editor.insertData = data => {
    const text = data.getData('text/plain');
    const { files } = data;

    if (files && files.length > 0) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        const [mime] = file.type.split('/');

        if (mime === 'image') {
          reader.addEventListener('load', () => {
            const url = reader.result;
            insertImage(editor, url as string);
          });

          reader.readAsDataURL(file);
        }
      });
    } else if (isImageUrl(text)) {
      insertImage(editor, text);
    } else {
      insertData(data);
    }
  };

  return editor;
};

export const deleteSelectedImage = async (editor: Editor, node: ImageElement, path: Path) => {
  if (node && path) {
    const url = node.url;
    try {
      await apiService.image.deleteImage(url);
    } catch (error) {
      console.error('Error deleting image:', error);
    }
    Transforms.removeNodes(editor, { at: path });
    return true;
  }
  return false;
};

export const isImageUrl = (url: string): boolean => {
  if (!url) return false;
  const ext = new URL(url).pathname.split('.').pop();
  if (!ext) return false;
  return ALLOWED_IMAGE_EXTENSIONS.includes(ext);
};
