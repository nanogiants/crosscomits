import AddIcon from '@mui/icons-material/Add';
import { Button, Stack, TextField, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import NewPostImage from '../../assets/new-post.png';
import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { HeaderImageEdit } from '../../components/HeaderImageEdit';
import { LoadingOverlay } from '../../components/LoadingOverlay';
import { Sortable } from '../../components/Sortable';
import { Backbutton } from '../../components/buttons/Backbutton';
import OwnPostCard from '../../components/cards/OwnPostCard';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../../router';
import { apiService } from '../../services/api';
import { PostResponseDto } from '../../services/api/posts';
import { base64ToFile } from '../../utils/base64';
import { CollectionAddPostContainer } from '../DashboardEditCollectionPage/CollectionAddPostContainer';

export function DashboardNewCollectionPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [title, setTitle] = useState('');
  const [subheader, setSubheader] = useState('');
  const [posts, setPosts] = useState<PostResponseDto[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showPostContainer, setShowPostContainer] = useState(false);
  const [saving, setSaving] = useState(false);

  const saveable = useMemo(() => {
    const hasTitle = title !== '';
    const hasSubheader = subheader !== '';
    const hasPreviewImage = previewImage !== null;
    return hasTitle && hasSubheader && hasPreviewImage && !saving;
  }, [title, subheader, previewImage, saving]);

  const createCollection = async () => {
    setSaving(true);
    const created = await apiService.collection.createCollection({
      title,
      subheader,
      downloadable: false,
      tags: [],
      postIds: posts.map(post => post.id),
      imagefile: previewImage ? await base64ToFile(previewImage, 'imagefile') : undefined,
    });
    setSaving(false);
    setPreviewImage(null);
    navigate(
      replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTION}/edit`, {
        collectionId: created.id,
      }),
    );
  };

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTIONS}`}></Backbutton>
        <div>
          <Button
            onClick={() => {
              createCollection();
            }}
            disabled={!saveable}>
            {t('dashboard.saveCollection')}
          </Button>
        </div>
      </DashboardAppbarbase>
      <Stack gap="16px" height="100%" padding="32px">
        <HeaderImageEdit src={previewImage} onChange={i => setPreviewImage(i)} />
        <TextField label={t('dashboard.collectionName')} value={title} onChange={e => setTitle(e.target.value)} variant="standard" />
        <TextField
          label={t('dashboard.descriptionText')}
          multiline
          value={subheader}
          onChange={e => setSubheader(e.target.value)}
          variant="standard"
        />
        <Typography variant="h5">{t('dashboard.posts')}</Typography>

        <Sortable
          items={posts}
          onChange={setPosts}
          strategy="rect"
          handle={{
            top: '16px',
            right: '16px',
            color: 'primary',
          }}
          renderItem={post => (
            <OwnPostCard
              style={{ height: '100%' }}
              title={post.id}
              subheader={post.subheader}
              image={post.image}
              tags={post.tags}
              status={post.status}
              onDownloadClick={post.downloadable ? () => console.log('click download') : undefined}
              onDeleteClick={() => {
                setPosts(posts.filter(p => p.id !== post.id));
              }}></OwnPostCard>
          )}></Sortable>

        {posts.length === 0 ? (
          <Stack alignItems={'center'} width={'100%'} gap={'32px'}>
            <img
              src={NewPostImage}
              alt=""
              style={{
                width: '210px',
              }}
            />
            <Stack alignItems={'center'} gap={'16px'}>
              <Typography variant="h6">{t('dashboard.addPostsToCollection')}</Typography>
              <Button startIcon={<AddIcon />} variant="contained" onClick={() => setShowPostContainer(true)}>
                {t('dashboard.addPost')}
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
            {t('dashboard.addPost')}
          </Button>
        )}

        <CollectionAddPostContainer
          visible={showPostContainer}
          onClose={() => setShowPostContainer(false)}
          postIdsInCollection={posts.map(post => post.id)}
          onPostAdd={p => {
            setShowPostContainer(false);
            setPosts([...posts, p].sort((a, b) => a.createdAt - b.createdAt));
          }}
        />
      </Stack>
      <LoadingOverlay visible={saving} text={t('dashboard.saving')}></LoadingOverlay>
    </Stack>
  );
}
