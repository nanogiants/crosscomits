import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Box, Container, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export const FAQPage = () => {
  const { t } = useTranslation();

  const faqItems = [
    {
      question: t('faq.questions.whatIsPlatform'),
      answer: t('faq.answers.whatIsPlatform'),
    },
    {
      question: t('faq.questions.whoCanUse'),
      answer: t('faq.answers.whoCanUse'),
    },
    {
      question: t('faq.questions.isFree'),
      answer: t('faq.answers.isFree'),
    },
    {
      question: t('faq.questions.whatIsMediator'),
      answer: t('faq.answers.whatIsMediator'),
    },
    {
      question: t('faq.questions.dontUnderstand'),
      answer: t('faq.answers.dontUnderstand'),
    },
    {
      question: t('faq.questions.dataSecure'),
      answer: t('faq.answers.dataSecure'),
    },
    {
      question: t('faq.questions.canDownload'),
      answer: t('faq.answers.canDownload'),
    },
    {
      question: t('faq.questions.canModify'),
      answer: t('faq.answers.canModify'),
    },
  ];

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
        <Typography variant="h5" marginBottom={2}>
          <span role="img" aria-label="Fragezeichen">
            ❓
          </span>{' '}
          {t('faq.title')}
        </Typography>

        <Typography variant="body1" paragraph>
          {t('faq.description')}
        </Typography>

        <Box sx={{ width: '100%', mt: 2 }}>
          {faqItems.map((item, index) => (
            <Accordion key={index} sx={{ mb: 1 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`panel${index}-content`} id={`panel${index}-header`}>
                <Typography variant="h6" sx={{ fontWeight: 500 }}>
                  {item.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body1">{item.answer}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>

        <Box sx={{ mt: 4, p: 3, backgroundColor: '#f5f5f5', borderRadius: 2, width: '100%' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            <span role="img" aria-label="Glühbirne">
              💡
            </span>{' '}
            {t('faq.needMoreHelp')}
          </Typography>
          <Typography variant="body1">{t('faq.helpText')}</Typography>
          <ul>
            <li>{t('faq.helpOptions.contactMediators')}</li>
            <li>{t('faq.helpOptions.useInfoIcon')}</li>
            <li>{t('faq.helpOptions.useSearch')}</li>
          </ul>
        </Box>
      </Container>
    </Stack>
  );
};
