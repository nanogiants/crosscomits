import AddIcon from '@mui/icons-material/Add';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { format } from 'date-fns';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLoaderData, useRevalidator } from 'react-router-dom';

import NewPostImage from '../../assets/new-post.png';
import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { HeaderImageEdit } from '../../components/HeaderImageEdit';
import { SaveIndicator } from '../../components/SaveIndicator';
import { Sortable } from '../../components/Sortable';
import { Toast, ToastHandle } from '../../components/Toast';
import { Backbutton } from '../../components/buttons/Backbutton';
import OwnPostCard from '../../components/cards/OwnPostCard';
import { useAutoSave } from '../../hooks/useAutoSave';
import { ROUTE_SEGEMENTS } from '../../router';
import { DashboardEditCollectionLoaderData } from '../../router/loader/dashboard/collections/collection';
import { apiService } from '../../services/api';
import { CollectionResponseDto } from '../../services/api/collections';
import { PostResponseDto } from '../../services/api/posts';
import { arraysHaveSameContent } from '../../utils/array';
import { base64ToFile } from '../../utils/base64';

import { CollectionAddPostContainer } from './CollectionAddPostContainer';

interface EditableFields {
  title: string;
  subheader: string;
  previewImage: string | null;
  posts: PostResponseDto[];
}

const getEditablefieldsFromCollection = (collection: CollectionResponseDto) => {
  return {
    title: collection.title,
    subheader: collection.subheader,
    previewImage: null,
    posts: collection.posts,
  };
};

export function DashboardEditCollectionPage() {
  const { collection } = useLoaderData() as Awaited<DashboardEditCollectionLoaderData>;
  const revalidator = useRevalidator();

  const toastRef = useRef<ToastHandle>(null);

  const [publishCollectionModalVisible, setPublishCollectionModalVisible] = useState(false);
  const [showPostContainer, setShowPostContainer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editableFields, setEditableFields] = useState<EditableFields>(getEditablefieldsFromCollection(collection));

  useEffect(() => {
    setEditableFields(getEditablefieldsFromCollection(collection));
  }, [collection]);

  const saveable = useMemo(() => {
    const titleValid = editableFields.title.length > 0;
    const subheaderValid = editableFields.subheader.length > 0;

    if (!titleValid || !subheaderValid || saving) {
      return false;
    }

    const titleChanged = editableFields.title !== collection.title;
    const subheaderChanged = editableFields.subheader !== collection.subheader;
    const postsChanged = !arraysHaveSameContent(editableFields.posts, collection.posts);
    const previewImageChanged = editableFields.previewImage !== null;

    return titleChanged || subheaderChanged || postsChanged || previewImageChanged;
  }, [collection, editableFields, saving]);

  const updateCollection = async () => {
    setSaving(true);
    await apiService.collection.updateCollection(collection.id, {
      title: editableFields.title,
      subheader: editableFields.subheader,
      downloadable: collection.downloadable,
      tags: collection.tags,
      postIds: editableFields.posts.map(post => post.id),
      imagefile: editableFields.previewImage ? await base64ToFile(editableFields.previewImage, 'imagefile') : undefined,
    });
    setSaving(false);
    revalidator.revalidate();
  };

  const publishCollection = async () => {
    setSaving(true);
    await apiService.collection.publishCollection(collection.id);
    setSaving(false);
    setPublishCollectionModalVisible(false);
    revalidator.revalidate();
  };

  useAutoSave<EditableFields>(
    {
      localStorageKey: `draft_post_${collection.id}`,
      getDataForOfflineSave: () => {
        toastRef.current?.showNotification('Changes saved locally', 'info');
        return editableFields;
      },
      onRestore: content => {
        if (content) {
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
          await updateCollection();
        }
      },
    },
    [editableFields],
  );

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTIONS}`}></Backbutton>
        <Stack direction="row" alignItems={'center'} gap={'16px'}>
          <SaveIndicator saving={saving} />
          {collection.publishedAt ? null : (
            <Button
              onClick={() => {
                setPublishCollectionModalVisible(true);
              }}
              disabled={saveable}>
              Sammlung veröffentlichen
            </Button>
          )}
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
            {collection.publishedAt
              ? `Sammlung veröffentlicht am ${format(collection.publishedAt, 'dd.MM.yyyy')}`
              : 'Sammlung noch nicht veröffentlicht'}
          </Typography>
        </Stack>

        <HeaderImageEdit
          src={editableFields.previewImage ?? collection.image}
          onChange={i => {
            setEditableFields({
              ...editableFields,
              previewImage: i,
            });
          }}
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
        <Typography variant="h5">Beiträge</Typography>

        <Sortable
          items={editableFields.posts}
          onChange={items => {
            setEditableFields({
              ...editableFields,
              posts: items,
            });
          }}
          strategy="rect"
          handle={{
            top: '16px',
            right: '16px',
            color: 'primary',
          }}
          renderItem={post => (
            <OwnPostCard
              style={{ height: '100%' }}
              title={post.title}
              subheader={post.subheader}
              image={post.image}
              tags={post.tags}
              status={post.status}
              onDownloadClick={post.downloadable ? () => console.log('click download') : undefined}
              onDeleteClick={() => {
                setEditableFields({
                  ...editableFields,
                  posts: editableFields.posts.filter(p => p.id !== post.id),
                });
              }}></OwnPostCard>
          )}></Sortable>

        {editableFields.posts.length === 0 ? (
          <Stack alignItems={'center'} width={'100%'} gap={'32px'}>
            <img
              src={NewPostImage}
              alt=""
              style={{
                width: '210px',
              }}
            />
            <Stack alignItems={'center'} gap={'16px'}>
              <Typography variant="h6">Füge Beiträge zu deiner Sammlung hinzu!</Typography>
              <Button startIcon={<AddIcon />} variant="contained" onClick={() => setShowPostContainer(true)}>
                Beitrag hinzufügen
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Button
            sx={{
              width: '200px',
            }}
            startIcon={<AddIcon />}
            variant="contained"
            onClick={() => setShowPostContainer(true)}>
            Beitrag hinzufügen
          </Button>
        )}

        <CollectionAddPostContainer
          visible={showPostContainer}
          onClose={() => setShowPostContainer(false)}
          postIdsInCollection={editableFields.posts.map(post => post.id)}
          onPostAdd={p => {
            setShowPostContainer(false);
            setEditableFields({
              ...editableFields,
              posts: [...editableFields.posts, p].sort((a, b) => a.createdAt - b.createdAt),
            });
          }}
        />
      </Stack>

      <Dialog open={publishCollectionModalVisible} onClose={() => setPublishCollectionModalVisible(false)}>
        <DialogTitle>Sammlung veröffentlichen?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deine Sammlung ist fertig? Herzlichen Glückwunsch! Möchtest du sie nun veröffentlichen? Die Sammlung sowie alle geprüften
            Beiträge sind danach frei zugänglich.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setPublishCollectionModalVisible(false)}>
            Abbrechen
          </Button>
          <Button variant="contained" onClick={() => publishCollection()}>
            Sammlung veröffentlichen
          </Button>
        </DialogActions>
      </Dialog>

      <Toast ref={toastRef}></Toast>
    </Stack>
  );
}
