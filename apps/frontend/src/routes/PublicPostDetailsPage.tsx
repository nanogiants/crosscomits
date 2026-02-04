import { Box, Chip, Container, Stack, Typography, Button } from '@mui/material';
import { format } from 'date-fns';
import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData } from 'react-router-dom';

import { ContactAuthorModal } from '../components/modals/ContactAuthorModal';
import { PostContents } from '../components/posts/PostContents';
import { PostLoaderData } from '../router/loader/posts/post';

export function PublicPostDetailsPage() {
  const { post } = useLoaderData() as Awaited<PostLoaderData>;
  const { t } = useTranslation();
  const [contactModalOpen, setContactModalOpen] = useState(false);

  return (
    <Fragment>
      <img src={post.image} alt="" style={{ width: '100%', maxHeight: '240px', objectFit: 'cover' }} />
      <Stack
        gap={{
          xs: '24px',
          md: '40px',
        }}
        alignItems="center"
        marginBottom="50px">
        <Container
          maxWidth="lg"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '40px',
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
              {t('posts.publishedOn', { date: format(post.publishedAt, 'dd.MM.yyyy') })}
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
              justifyContent="space-between"
              marginTop="32px">
              <Typography variant="h4">{post.title}</Typography>
              {post.user && (
                <Button
                  variant="outlined"
                  onClick={() => setContactModalOpen(true)}
                  sx={{
                    alignSelf: { xs: 'flex-start', md: 'center' },
                    marginTop: { xs: '16px', md: '0px' },
                  }}>
                  {t('contactAuthor.buttonText')}
                </Button>
              )}
            </Stack>
            <Typography marginTop="12px" variant="body1">
              {post.subheader}
            </Typography>

            <Stack marginTop="24px" direction="row" gap="8px">
              {post.tags.map((tag, index) => (
                <Chip key={tag.name + index} label={tag.name} color="primary" />
              ))}
            </Stack>
          </Box>
        </Container>
        <Container
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}>
          <PostContents type={post.type} contents={post.content}></PostContents>
        </Container>
      </Stack>

      <ContactAuthorModal open={contactModalOpen} onClose={() => setContactModalOpen(false)} postId={post.id} author={post.user} />
    </Fragment>
  );
}
