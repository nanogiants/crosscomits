import { Autocomplete, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { apiService } from '../services/api';
import { Tag } from '../services/api/posts';

interface Props {
  selectedTagNames: string[];
  onChange: (tagNames: string[]) => void;
}

export const TagFilterSelection = ({ selectedTagNames, onChange }: Props) => {
  const { t } = useTranslation();
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);

  useEffect(() => {
    const loadTags = async () => {
      const loadedTags = await apiService.tags.getAllTags();
      setAvailableTags(loadedTags);
      setSelectedTags(loadedTags.filter(tag => selectedTagNames.includes(tag.name)));
    };
    loadTags();
  }, [selectedTagNames]);

  return (
    <Autocomplete
      multiple
      id="tag-filter"
      options={availableTags}
      value={selectedTags}
      getOptionLabel={option => option.name}
      renderInput={params => <TextField {...params} variant="standard" label={t('mediators.filterByTags')} placeholder="Tags auswählen" />}
      onChange={(_, newValue) => {
        setSelectedTags(newValue);
        onChange(newValue.map(tag => tag.name));
      }}
      isOptionEqualToValue={(option, value) => option.name === value.name}
      noOptionsText="Keine Tags gefunden"
    />
  );
};
