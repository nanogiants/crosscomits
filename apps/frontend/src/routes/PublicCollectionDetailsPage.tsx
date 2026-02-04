import { Box, Chip, Container, Stack, Typography } from '@mui/material';
import { format } from 'date-fns';
import { Fragment } from 'react/jsx-runtime';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useNavigate } from 'react-router-dom';

import PostCard from '../components/cards/PostCard';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { CollectionLoaderData } from '../router/loader/collections/collection';

export function PublicCollectionDetailsPage() {
  const { collection, navlinkPrefix } = useLoaderData() as Awaited<CollectionLoaderData>;
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Fragment>
      <img src={collection.image} alt="" style={{ width: '100%', maxHeight: '240px', objectFit: 'cover' }} />
      <Stack
        marginBottom="50px"
        gap={{
          xs: '24px',
          md: '40px',
        }}
        alignItems="center">
        <Container
          maxWidth="lg"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            paddingLeft: {
              xs: '0px',
              sm: '0px',
              md: '24px',
            },
            paddingRight: {
              xs: '0px',
              sm: '0px',
              md: '24px',
            },
          }}>
          <Stack>
            <Typography
              variant="subtitle1"
              color={theme => theme.palette.text.secondary}
              sx={{
                alignSelf: 'flex-end',
              }}>
              {t('collections.publishedOn', { date: format(collection.createdAt, 'dd.MM.yyyy') })}
            </Typography>
          </Stack>
          <Box
            sx={{
              paddingLeft: {
                xs: '16px',
                sm: '24px',
                md: '0px',
              },
              paddingRight: {
                xs: '16px',
                sm: '24px',
                md: '0px',
              },
            }}>
            <Stack
              flexDirection={{
                xs: 'column',
                md: 'row',
              }}
              justifyContent="space-between">
              <Typography variant="h4">{collection.title}</Typography>
            </Stack>
            <Typography marginTop="12px" variant="body1" whiteSpace="pre-wrap">
              {collection.subheader}
            </Typography>

            <Stack marginTop="24px" direction="row" gap="8px">
              {collection.tags.map((tag, index) => (
                <Chip key={tag + index} label={tag} color="primary" />
              ))}
            </Stack>
          </Box>
        </Container>
        <Container
          sx={{
            display: 'flex',
            gap: '24px',
            flexWrap: 'wrap',
          }}>
          {collection.posts.map((post, index) => (
            <PostCard
              key={post.title + index}
              collectionId={collection.id}
              postId={post.id}
              title={post.title}
              subheader={post.subheader}
              image={post.image}
              tags={post.tags}
              status={post.status}
              downloadable={post.downloadable}
              seenCount={post.seenCount}
              onCardClick={() => {
                navigate(
                  replaceRouteParams(`${navlinkPrefix}${ROUTE_SEGEMENTS.POST}`, {
                    postId: post.id,
                  }),
                );
              }}
            />
          ))}
        </Container>
      </Stack>
    </Fragment>
  );
}
