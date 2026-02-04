import { Button, Stack, TextField } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { HeaderImageEdit } from '../../components/HeaderImageEdit';
import { LoadingOverlay } from '../../components/LoadingOverlay';
import { Backbutton } from '../../components/buttons/Backbutton';
import { PostContentArticles } from '../../components/posts/PostContentArticle/PostContentArticles';
import { PostContentArticlesEditor } from '../../components/posts/PostContentArticle/PostContentArticlesEditor';
import { PostContentH5P } from '../../components/posts/PostContentH5P/PostContentH5P';
import { PostContentH5PEditor } from '../../components/posts/PostContentH5P/PostContentH5PEditor';
import { PostContentHymn } from '../../components/posts/PostContentHymn/PostContentHymn';
import { PostContentHymnEditor } from '../../components/posts/PostContentHymn/PostContentHymnEditor';
import { useSearchParamState } from '../../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../../router';
import { apiService } from '../../services/api';
import { ArticleContent, H5PContent, HymnContent, PostContentType, PostCreateRequestDto, PostType } from '../../services/api/posts';
import { base64ToFile } from '../../utils/base64';

export function DashboardNewPostPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [isPreview, setIsPreview] = useState(false);

  const [title, setTitle] = useState('');
  const [subheader, setSubheader] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [contents, setContents] = useState<PostContentType>([]);

  const [params] = useSearchParamState<{ type: PostType }>();

  const saveable = useMemo(() => {
    const hasTitle = title !== '';
    const hasSubheader = subheader !== '';
    const hasPreviewImage = previewImage !== null;
    const contentsChanged = contents.length > 0;

    return hasTitle && hasSubheader && hasPreviewImage && contentsChanged && !saving;
  }, [title, subheader, previewImage, contents, saving]);

  const createPost = async () => {
    if (!params.type) {
      return;
    }
    setSaving(true);

    const contentPayload: PostCreateRequestDto = {
      title,
      subheader,
      downloadable: false,
      tags: [],
      imagefile: previewImage ? await base64ToFile(previewImage, 'imagefile') : undefined,
      type: params.type,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      content: contents as any,
    };

    const created = await apiService.post.createPost(contentPayload);
    setSaving(false);
    setPreviewImage(null);
    navigate(
      replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POST}/edit`, {
        postId: created.id,
      }),
    );
  };

  useEffect(() => {
    if (!params.type || (params.type !== 'article' && params.type !== 'hymn' && params.type !== 'h5p')) {
      navigate(ROUTE_SEGEMENTS.NOT_FOUND, {
        replace: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderContent = () => {
    if (isPreview) {
      switch (params.type) {
        case 'article':
          return <PostContentArticles contents={contents as ArticleContent[]} />;
        case 'hymn':
          return <PostContentHymn contents={contents as HymnContent[]} />;
        case 'h5p':
          return <PostContentH5P contents={contents as H5PContent[]} />;
      }
    }

    switch (params.type) {
      case 'article':
        return <PostContentArticlesEditor contents={contents as ArticleContent[]} onChange={setContents} />;
      case 'hymn':
        return <PostContentHymnEditor contents={contents as HymnContent[]} onChange={setContents} />;
      case 'h5p':
        return <PostContentH5PEditor contents={contents as H5PContent[]} onChange={setContents} />;
    }

    return null;
  };

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POSTS}`}></Backbutton>
        <div>
          {!isPreview && (
            <Button
              onClick={() => {
                createPost();
              }}
              disabled={!saveable}>
              {t('dashboard.savePost')}
            </Button>
          )}

          <Button
            onClick={() => {
              setIsPreview(!isPreview);
            }}>
            {isPreview ? t('dashboard.exitPreview') : t('dashboard.preview')}
          </Button>
        </div>
      </DashboardAppbarbase>
      <Stack gap="16px" height="100%" padding="32px">
        <HeaderImageEdit src={previewImage} onChange={i => setPreviewImage(i)} />
        <TextField label={t('dashboard.title')} value={title} onChange={e => setTitle(e.target.value)} variant="standard" />
        <TextField
          label={t('dashboard.description')}
          multiline
          value={subheader}
          onChange={e => setSubheader(e.target.value)}
          variant="standard"
        />
        {renderContent()}
      </Stack>
      <LoadingOverlay visible={saving} text={t('dashboard.saving')}></LoadingOverlay>
    </Stack>
  );
}
