import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import { FunctionComponent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as Yup from 'yup';

import { User } from '../../interfaces/user';
import { apiService } from '../../services/api';

interface Props {
  open: boolean;
  onClose: () => void;
  postId: string;
  author: User | null;
}

interface ContactForm {
  title: string;
  email: string;
  message: string;
}

export const ContactAuthorModal: FunctionComponent<Props> = ({ open, onClose, postId, author }) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validationSchema = Yup.object({
    title: Yup.string().required(t('contactAuthor.validation.titleRequired')).max(200, t('contactAuthor.validation.titleMaxLength')),
    email: Yup.string().email(t('contactAuthor.validation.emailInvalid')).required(t('contactAuthor.validation.emailRequired')),
    message: Yup.string().required(t('contactAuthor.validation.messageRequired')).max(1000, t('contactAuthor.validation.messageMaxLength')),
  });

  const formik = useFormik<ContactForm>({
    initialValues: {
      title: '',
      email: '',
      message: '',
    },
    validationSchema,
    onSubmit: async values => {
      if (!author) {
        setError(t('contactAuthor.authorNotFound'));
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        await apiService.post.contactAuthor(postId, values);
        setIsSuccess(true);
        formik.resetForm();
      } catch (err) {
        setError(t('contactAuthor.error'));
      } finally {
        setIsLoading(false);
      }
    },
  });

  const handleClose = () => {
    if (isLoading) return;
    setIsSuccess(false);
    setError(null);
    formik.resetForm();
    onClose();
  };

  if (!author) {
    return null;
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth aria-labelledby="contact-author-dialog-title">
      <DialogTitle id="contact-author-dialog-title">{t('contactAuthor.title')}</DialogTitle>

      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {isSuccess ? (
            <Typography variant="body1" color="success.main">
              {t('contactAuthor.success')}
            </Typography>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary">
                {t('contactAuthor.description')}
              </Typography>

              {error && (
                <Typography variant="body2" color="error">
                  {error}
                </Typography>
              )}

              <form onSubmit={formik.handleSubmit}>
                <Stack spacing={2}>
                  <TextField
                    name="title"
                    label={t('contactAuthor.form.title')}
                    placeholder={t('contactAuthor.form.titlePlaceholder')}
                    value={formik.values.title}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.title && Boolean(formik.errors.title)}
                    helperText={formik.touched.title && formik.errors.title}
                    variant="outlined"
                    fullWidth
                    required
                  />

                  <TextField
                    name="email"
                    type="email"
                    label={t('contactAuthor.form.email')}
                    placeholder={t('contactAuthor.form.emailPlaceholder')}
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.email && Boolean(formik.errors.email)}
                    helperText={formik.touched.email && formik.errors.email}
                    variant="outlined"
                    fullWidth
                    required
                  />

                  <TextField
                    name="message"
                    label={t('contactAuthor.form.message')}
                    placeholder={t('contactAuthor.form.messagePlaceholder')}
                    value={formik.values.message}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.message && Boolean(formik.errors.message)}
                    helperText={formik.touched.message && formik.errors.message}
                    variant="outlined"
                    multiline
                    rows={4}
                    fullWidth
                    required
                    inputProps={{ maxLength: 1000 }}
                  />

                  <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'flex-end' }}>
                    {formik.values.message.length}/1000
                  </Typography>
                </Stack>
              </form>
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={isLoading}>
          {isSuccess ? t('common.close') : t('contactAuthor.form.cancel')}
        </Button>
        {!isSuccess && (
          <Button onClick={formik.submitForm} variant="contained" disabled={isLoading || !formik.isValid}>
            {isLoading ? '...' : t('contactAuthor.form.send')}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
