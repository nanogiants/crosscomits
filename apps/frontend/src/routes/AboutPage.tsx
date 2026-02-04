import { Container, Stack, Typography, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';

export const AboutPage = () => {
  const { t } = useTranslation();

  return (
    <Stack alignItems="center">
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          marginTop: theme => theme.spacing(2),
        }}>
        <Typography variant="h5" marginBottom={3}>
          <span role="img" aria-label="Information">
            ℹ️
          </span>{' '}
          {t('about.title')}
        </Typography>

        {/* Introduction Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="body1" paragraph>
            {t('about.intro.question')}
          </Typography>
          <Typography variant="body1" paragraph sx={{ fontWeight: 500 }}>
            {t('about.intro.support')}
          </Typography>
        </Box>

        {/* Project Information Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="body1" paragraph>
            {t('about.project.name')}
          </Typography>
          <Typography variant="body1" paragraph>
            {t('about.project.goal')}
          </Typography>
        </Box>

        {/* Diversity and Community Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="body1" paragraph>
            <span role="img" aria-label="People holding hands">
              👫
            </span>{' '}
            {t('about.project.diversity')}
          </Typography>
          <Typography variant="body1" paragraph>
            <span role="img" aria-label="Speech bubble">
              💬
            </span>{' '}
            {t('about.project.community')}
          </Typography>
        </Box>

        {/* Development Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
            <span role="img" aria-label="Tools">
              🔧
            </span>{' '}
            {t('about.development.title')}
          </Typography>
          <ul style={{ marginLeft: '1rem', marginBottom: '1rem' }}>
            <li>
              <Typography variant="body1" component="span">
                {t('about.development.materials')}
              </Typography>
            </li>
            <li>
              <Typography variant="body1" component="span" sx={{ mt: 1, display: 'block' }}>
                {t('about.development.platform')}
              </Typography>
            </li>
            <li>
              <Typography variant="body1" component="span" sx={{ mt: 1, display: 'block' }}>
                {t('about.development.support')}
              </Typography>
            </li>
          </ul>
        </Box>

        {/* Platform Description */}
        <Typography variant="body1" paragraph>
          {t('about.description')}
        </Typography>

        {/* Learning Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
            <span role="img" aria-label="Learning">
              📚
            </span>{' '}
            {t('about.learning.title')}
          </Typography>
          <ul style={{ marginLeft: '1rem', marginBottom: '1rem' }}>
            <li>
              <Typography variant="body1" component="span">
                <span role="img" aria-label="Check mark">
                  ✔
                </span>{' '}
                {t('about.learning.fakeMessages')}
              </Typography>
            </li>
            <li>
              <Typography variant="body1" component="span" sx={{ mt: 1, display: 'block' }}>
                <span role="img" aria-label="Check mark">
                  ✔
                </span>{' '}
                {t('about.learning.dataProtection')}
              </Typography>
            </li>
            <li>
              <Typography variant="body1" component="span" sx={{ mt: 1, display: 'block' }}>
                <span role="img" aria-label="Check mark">
                  ✔
                </span>{' '}
                {t('about.learning.passwords')}
              </Typography>
            </li>
            <li>
              <Typography variant="body1" component="span" sx={{ mt: 1, display: 'block' }}>
                <span role="img" aria-label="Check mark">
                  ✔
                </span>{' '}
                {t('about.learning.helpOthers')}
              </Typography>
            </li>
          </ul>
        </Box>

        {/* Platform Benefits Section */}
        <Box sx={{ mb: 3, p: 3, backgroundColor: '#f5f5f5', borderRadius: 2, width: '100%' }}>
          <Typography variant="body1" paragraph>
            {t('about.platform.forYou')}
          </Typography>
          <ul style={{ marginLeft: '1rem', marginBottom: '1rem' }}>
            <li>
              <Typography variant="body1" component="span">
                {t('about.platform.noExpert')}
              </Typography>
            </li>
            <li>
              <Typography variant="body1" component="span" sx={{ mt: 1, display: 'block' }}>
                {t('about.platform.noAccount')}
              </Typography>
            </li>
            <li>
              <Typography variant="body1" component="span" sx={{ mt: 1, display: 'block' }}>
                {t('about.platform.ownPace')}
              </Typography>
            </li>
          </ul>
        </Box>

        {/* Call to Action */}
        <Typography variant="h6" sx={{ fontWeight: 500, textAlign: 'center', width: '100%' }}>
          <span role="img" aria-label="Rocket">
            🚀
          </span>{' '}
          {t('about.callToAction')}
        </Typography>
      </Container>
    </Stack>
  );
};
