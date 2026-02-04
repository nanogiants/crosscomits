import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { format } from 'date-fns';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLoaderData, useRevalidator } from 'react-router-dom';

import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { HeaderImageEdit } from '../../components/HeaderImageEdit';
import { SaveIndicator } from '../../components/SaveIndicator';
import { TagSelection } from '../../components/TagSelection';
import { Toast, ToastHandle } from '../../components/Toast';
import { Backbutton } from '../../components/buttons/Backbutton';
import { PostContentArticles } from '../../components/posts/PostContentArticle/PostContentArticles';
import { PostContentArticlesEditor } from '../../components/posts/PostContentArticle/PostContentArticlesEditor';
import { PostContentH5P } from '../../components/posts/PostContentH5P/PostContentH5P';
import { PostContentH5PEditor } from '../../components/posts/PostContentH5P/PostContentH5PEditor';
import { PostContentHymn } from '../../components/posts/PostContentHymn/PostContentHymn';
import { PostContentHymnEditor } from '../../components/posts/PostContentHymn/PostContentHymnEditor';
import { useAutoSave } from '../../hooks/useAutoSave';
import { ROUTE_SEGEMENTS } from '../../router';
import { DashboardEditPostLoaderData } from '../../router/loader/dashboard/posts/post';
import { apiService } from '../../services/api';
import { ArticleContent, H5PContent, HymnContent, PostContentType, PostResponseDto, Tag } from '../../services/api/posts';
import { arraysHaveSameContent } from '../../utils/array';
import { base64ToFile } from '../../utils/base64';

interface EditableFields {
  title: string;
  subheader: string;
  previewImage: string | null;
  contents: PostContentType;
  tags: Tag[];
  status: string; // 'draft' | 'pending_moderation' | 'published'
}

const getEditablefieldsFromPost = (post: PostResponseDto) => {
  return {
    title: post.title,
    subheader: post.subheader,
    previewImage: null,
    contents: post.content,
    tags: post.tags,
    status: post.status || (post.publishedAt ? 'published' : 'draft'),
  };
};

export function DashboardEditPostPage() {
  const { post } = useLoaderData() as Awaited<DashboardEditPostLoaderData>;
  const revalidator = useRevalidator();

  const toastRef = useRef<ToastHandle>(null);

  const [isPreview, setIsPreview] = useState(false);
  const [publishPostLoading, setPublishPostLoading] = useState(false);
  const [publishPostModalVisible, setPublishPostModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editableFields, setEditableFields] = useState<EditableFields>(getEditablefieldsFromPost(post));

  useEffect(() => {
    setEditableFields(getEditablefieldsFromPost(post));
  }, [post]);

  const saveable = useMemo(() => {
    const titleValid = editableFields.title.length > 0;
    const subheaderValid = editableFields.subheader.length > 0;

    if (!titleValid || !subheaderValid || saving) {
      return false;
    }

    const titleChanged = editableFields.title !== post.title;
    const subheaderChanged = editableFields.subheader !== post.subheader;
    const contentsChanged = !arraysHaveSameContent(editableFields.contents, post.content);
    const tagsChanged = !arraysHaveSameContent(editableFields.tags, post.tags);
    const previewImageChanged = editableFields.previewImage !== null;

    return titleChanged || subheaderChanged || contentsChanged || tagsChanged || previewImageChanged;
  }, [editableFields, post, saving]);

  const updatePost = useCallback(
    async (): Promise<void> => {
      setSaving(true);

      await apiService.post.updatePost(post.id, {
        title: editableFields.title,
        subheader: editableFields.subheader,
        downloadable: post.downloadable,
        tags: editableFields.tags,
        imagefile: editableFields.previewImage ? await base64ToFile(editableFields.previewImage, 'imagefile') : undefined,
        content: editableFields.contents,
      });
      revalidator.revalidate();
      setSaving(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [post, editableFields],
  );

  useAutoSave<EditableFields>(
    {
      localStorageKey: `draft_post_${post.id}`,
      getDataForOfflineSave: () => {
        toastRef.current?.showNotification('Changes saved locally', 'info');
        return editableFields;
      },
      onRestore: content => {
        if (content) {
          console.log(content.contents);
          setEditableFields(content);
          toastRef.current?.showNotification('Changes loaded from local storage', 'info');
        }
      },
      onError: () => {
        toastRef.current?.showNotification('Failed to save changes. Content saved locally.', 'error');
        return editableFields;
      },
      onAutoSave: async () => {
        if (saveable) {
          await updatePost();
        }
      },
    },
    [editableFields],
  );

  const requestPublishPost = async () => {
    setPublishPostLoading(true);
    try {
      await apiService.post.requestPublishPost(post.id);
      setPublishPostModalVisible(false);
      toastRef.current?.showNotification('Veröffentlichung wurde angefordert und wartet auf Freigabe durch einen Moderator.', 'info');
      revalidator.revalidate();
    } catch (e) {
      toastRef.current?.showNotification('Fehler beim Anfordern der Veröffentlichung.', 'error');
    } finally {
      setPublishPostLoading(false);
    }
  };

  const onSetTags = (tags: Tag[]) => {
    setEditableFields({
      ...editableFields,
      tags: tags,
    });
  };

  const renderContents = useMemo(() => {
    if (isPreview) {
      switch (post.type) {
        case 'article':
          return <PostContentArticles contents={editableFields.contents.filter(c => c.value !== null) as ArticleContent[]} />;
        case 'hymn':
          return <PostContentHymn contents={editableFields.contents.filter(c => c.value !== null) as HymnContent[]} />;
        case 'h5p':
          return <PostContentH5P contents={editableFields.contents.filter(c => c.value !== null) as H5PContent[]} />;
      }
    }

    switch (post.type) {
      case 'article':
        return (
          <PostContentArticlesEditor
            contents={editableFields.contents as ArticleContent[]}
            onChange={v => {
              setEditableFields({
                ...editableFields,
                contents: v,
              });
            }}
          />
        );
      case 'hymn':
        return (
          <PostContentHymnEditor
            contents={editableFields.contents as HymnContent[]}
            onChange={v => {
              setEditableFields({
                ...editableFields,
                contents: v,
              });
            }}
          />
        );
      case 'h5p':
        return (
          <PostContentH5PEditor
            contents={editableFields.contents as H5PContent[]}
            onChange={v => {
              console.log('onChange', v);
              setEditableFields({
                ...editableFields,
                contents: v,
              });
            }}
          />
        );
    }

    return null;
  }, [editableFields, isPreview, post.type]);

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POSTS}`}></Backbutton>
        <Stack direction="row" alignItems={'center'} gap={'16px'}>
          {!isPreview && <SaveIndicator saving={saving} />}
          {!isPreview && editableFields.status === 'draft' && (
            <Button
              onClick={() => {
                setPublishPostModalVisible(true);
              }}
              disabled={saveable || publishPostLoading}>
              Veröffentlichung anfordern
            </Button>
          )}
          {!isPreview && editableFields.status === 'pending_moderation' && <Button disabled>Wartet auf Freigabe</Button>}
          {!isPreview && editableFields.status === 'published' && <Button disabled>Veröffentlicht</Button>}
          <Button
            onClick={() => {
              setIsPreview(!isPreview);
            }}>
            {isPreview ? 'Vorschau verlassen' : 'Vorschau'}
          </Button>
        </Stack>
      </DashboardAppbarbase>
      <Stack gap="16px" height="100%" padding="32px">
        <Stack>
          <Typography
            variant="subtitle1"
            color={theme => theme.palette.text.secondary}
            sx={{
              alignSelf: 'flex-end',
            }}>
            {editableFields.status === 'published'
              ? `Beitrag veröffentlicht am ${format(post.publishedAt, 'dd.MM.yyyy')}`
              : editableFields.status === 'pending_moderation'
                ? 'Beitrag wartet auf Freigabe durch einen Moderator'
                : 'Beitrag noch nicht veröffentlicht'}
          </Typography>
        </Stack>

        <HeaderImageEdit
          src={editableFields.previewImage ?? post.image}
          onChange={i =>
            setEditableFields({
              ...editableFields,
              previewImage: i,
            })
          }
        />
        <TextField
          label="Titel"
          value={editableFields.title}
          onChange={e => {
            setEditableFields({
              ...editableFields,
              title: e.target.value,
            });
          }}
          variant="standard"
        />
        <TextField
          label="Beschreibung"
          multiline
          value={editableFields.subheader}
          onChange={e => {
            setEditableFields({
              ...editableFields,
              subheader: e.target.value,
            });
          }}
          variant="standard"
        />
        <TagSelection toastRef={toastRef} tags={editableFields.tags} setTags={onSetTags} />
        {renderContents}
      </Stack>

      <Dialog open={publishPostModalVisible} onClose={() => setPublishPostModalVisible(false)}>
        <DialogTitle>Veröffentlichung anfordern?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Dein Beitrag ist fertig? Herzlichen Glückwunsch! Die Veröffentlichung muss jetzt von einem Moderator freigegeben werden.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setPublishPostModalVisible(false)}>
            Abbrechen
          </Button>
          <Button variant="contained" onClick={requestPublishPost} disabled={publishPostLoading}>
            {publishPostLoading ? 'Loading...' : 'Veröffentlichung anfordern'}
          </Button>
        </DialogActions>
      </Dialog>

      <Toast ref={toastRef}></Toast>
    </Stack>
  );
}
