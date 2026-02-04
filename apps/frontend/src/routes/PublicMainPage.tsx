import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Box, Button, Chip, Container, Stack, Tab, Tabs, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLoaderData, useNavigate } from 'react-router-dom';

import SearchImage from '../assets/landingpage-search.svg';
import TeacherImage from '../assets/landingpage-teacher.svg';
import VideocallImage from '../assets/landingpage-videocall.webp';
import CollectionCard from '../components/cards/CollectionCard';
import { useSearchParamState } from '../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { CollectionsLoaderData, CollectionsLoaderParams } from '../router/loader/collections/collections';

export function PublicMainPage() {
  const { collections, navlinkPrefix } = useLoaderData() as Awaited<CollectionsLoaderData>;
  const { t } = useTranslation();

  const navigate = useNavigate();
  const [params, setParam] = useSearchParamState<CollectionsLoaderParams>();

  const tabs = useMemo<
    {
      label: string;
      value: string;
    }[]
  >(
    () => [
      {
        label: t('sorting.mostViewed'),
        value: 'most-viewed',
      },
      {
        label: t('sorting.newest'),
        value: 'newest',
      },
      {
        label: t('sorting.mostPopular'),
        value: 'most-popular',
      },
    ],
    [t],
  );

  const selectedTabIndex = useMemo(() => {
    switch (params.orderBy) {
      case 'seenCount':
        return 0;
      case 'createdAt':
        return 1;
      case 'upvotes':
        return 2;
      default:
        return 0;
    }
  }, [params]);

  return (
    <Box sx={{ width: '100%', backgroundColor: '#F8FAFB' }}>
      {/* Section 1 */}
      <Box sx={{ backgroundColor: '#DFEAF0' }}>
        <Container
          maxWidth="lg"
          sx={{
            padding: { xs: '56px 16px', md: '120px 64px 154px' },
            display: 'flex',
            flexDirection: {
              xs: 'column',
              md: 'row',
            },
            gap: '24px',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Stack alignItems="flex-start" gap="32px">
            <Chip
              color="primary"
              label={t('home.universityChip')}
              variant="outlined"
              sx={{
                borderWidth: 2,
                fontWeight: 500,
                cursor: 'default',
                '&:hover': {
                  backgroundColor: 'transparent',
                },
              }}
            />
            <Stack gap="24px">
              <Typography variant="h2">{t('home.heroTitle')}</Typography>
              <Typography variant="body1">{t('home.heroDescription')}</Typography>
            </Stack>
          </Stack>
          <Stack
            direction="row"
            justifyContent="center"
            height={{
              xs: '219px',
              md: '360px',
            }}>
            <img src={SearchImage} alt="" />
          </Stack>
        </Container>
      </Box>

      {/* Section 2 */}
      <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', padding: { xs: '56px 16px', md: '176px 144px 0' } }}>
        <Stack gap="24px" alignItems="center" textAlign="center">
          <Typography variant="h3">{t('home.section2Title')}</Typography>
          <Typography variant="body1">{t('home.section2Description')}</Typography>
          <Button component={Link} to="/mediators" variant="contained">
            {t('home.toMediatorsButton')}
          </Button>
        </Stack>

        <Stack
          justifyContent="center"
          marginTop={{
            xs: '0',
            md: '-48px',
          }}
          marginBottom={{
            xs: '0',
            md: '-48px',
          }}>
          <img src={VideocallImage} alt="" style={{ width: '100%' }} />
        </Stack>
      </Container>

      {/* Section 3 */}
      <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', padding: { xs: '56px 16px', md: '176px 24px 120px 24px' } }}>
        <Stack gap="24px" alignItems="center" textAlign="center">
          <Typography variant="h3">{t('home.section3Title')}</Typography>
          <Typography variant="body1">{t('home.section3Description')}</Typography>
          <Tabs value={selectedTabIndex} indicatorColor="primary" textColor="primary">
            {tabs.map((tab, index) => (
              <Tab
                key={tab.label + index}
                label={tab.label}
                onClick={() => {
                  switch (tab.value) {
                    case 'most-viewed':
                      setParam('orderBy', 'seenCount');
                      setParam('order', 'DESC');
                      break;
                    case 'newest':
                      setParam('orderBy', 'createdAt');
                      setParam('order', 'DESC');
                      break;
                    case 'most-popular':
                      setParam('orderBy', 'upvotes');
                      setParam('order', 'DESC');
                      break;
                  }
                }}
              />
            ))}
          </Tabs>
          {/* List of Cards */}
          <Stack
            direction="row"
            flexWrap="wrap"
            justifyContent={{
              xs: 'center',
              md: 'flex-start',
            }}
            gap="24px">
            {collections.data
              .map((collection, index) => (
                <CollectionCard
                  key={collection.title + index}
                  collectionId={collection.id}
                  title={collection.title}
                  subheader={collection.subheader}
                  image={collection.image}
                  published={collection.publishedAt !== null}
                  downloadable={collection.downloadable}
                  seenCount={collection.seenCount}
                  onCardClick={() => {
                    navigate(
                      replaceRouteParams(`${navlinkPrefix}${ROUTE_SEGEMENTS.COLLECTION}`, {
                        collectionId: collection.id,
                      }),
                    );
                  }}
                  onDownloadClick={() => console.log('download click')}
                />
              ))
              .reverse()}
          </Stack>
          <Button component={Link} to="/collections" size="large" color="primary" variant="text" endIcon={<ArrowForwardIcon />}>
            {t('home.showMoreButton')}
          </Button>
        </Stack>
      </Container>

      {/* Section 4 */}
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexDirection: {
            xs: 'column',
            md: 'row-reverse',
          },
          gap: {
            xs: '24px',
            md: '36px',
          },
          padding: { xs: '56px 16px', md: '146px 64px 213px' },
        }}>
        <Stack
          gap="24px"
          alignItems={{
            xs: 'center',
            md: 'start',
          }}
          textAlign={{
            xs: 'center',
            md: 'start',
          }}>
          <Typography variant="h3">{t('home.section4Title')}</Typography>
          <Typography variant="body1">{t('home.section4Description')}</Typography>
          <Button href="https://crosscomits.de/?page_id=27" target="_blank" variant="contained">
            {t('home.joinNowButton')}
          </Button>
        </Stack>

        <Stack
          width="100%"
          height={{
            xs: '239px',
            md: '330px',
          }}
          direction="row"
          justifyContent="center"
          marginTop="0">
          <img src={TeacherImage} alt="" />
        </Stack>
      </Container>
    </Box>
  );
}
