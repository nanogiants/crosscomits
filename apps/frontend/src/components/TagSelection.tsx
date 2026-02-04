import { Autocomplete, createFilterOptions, Stack, TextField } from '@mui/material';
import { FunctionComponent, useEffect, useState } from 'react';

import { apiService } from '../services/api';
import { Tag } from '../services/api/posts';

import { ToastHandle } from './Toast';

interface Props {
  toastRef: React.RefObject<ToastHandle>;
  tags: Tag[];
  setTags: (tags: Tag[]) => void;
  readOnly?: boolean;
}

const ADD_SUFFIX = 'hinzufügen';

export const TagSelection: FunctionComponent<Props> = ({ toastRef, tags, setTags, readOnly }) => {
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);

  useEffect(() => {
    const loadTags = async () => {
      const loadedTags = await apiService.tags.getAllTags();
      setAvailableTags(loadedTags);
    };
    loadTags();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createNewTag = async (tagName: string) => {
    try {
      const createdTag = await apiService.tags.createTag(tagName.trim());
      setAvailableTags([...availableTags, createdTag]);
      setTags([...tags, createdTag]);
    } catch (error) {
      toastRef.current?.showNotification('Failed to create tag', 'error');
    }
  };

  const getAlreadyExistingTag = (tag: string) => {
    return availableTags.find(t => t.name === tag.trim());
  };

  const onCreateOption = (newTagName: string) => {
    const alreadyExistingTag = getAlreadyExistingTag(newTagName);
    if (alreadyExistingTag) {
      toastRef.current?.showNotification('Used already existing Tag', 'warning');
      if (!tags.find(tag => tag.id === alreadyExistingTag.id)) {
        setTags([...tags, alreadyExistingTag]);
      }
    } else {
      !readOnly && createNewTag(newTagName);
    }
  };

  type TagDetails = {
    option: Tag | string;
  };

  const onTagChange = (event: React.SyntheticEvent, newValue: (string | Tag)[], reason: string, details?: unknown) => {
    const tagDetails = details as TagDetails;
    if (reason === 'selectOption') {
      const selectedTag = tagDetails.option as Tag;

      if (selectedTag.name.endsWith(ADD_SUFFIX)) {
        const newTagName = selectedTag.name.replace(ADD_SUFFIX, '').replace(/"/g, '').trim();
        onCreateOption(newTagName);
        return;
      }

      if (!tags.find(tag => tag.id === selectedTag.id)) {
        setTags([...tags, selectedTag]);
      }
      return;
    }
    if (reason === 'removeOption') {
      const removedTag = tagDetails.option as Tag;
      setTags(tags.filter(tag => tag.id !== removedTag.id));
      return;
    }
    if (reason === 'createOption') {
      const newTagName = tagDetails.option as string;
      onCreateOption(newTagName);
    }
  };

  const filter = createFilterOptions<Tag>();

  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Autocomplete
        multiple
        freeSolo
        id="tags-standard"
        options={availableTags}
        getOptionLabel={option => (option as Tag).name}
        renderInput={params => <TextField {...params} variant="standard" label="Tags" placeholder="Tags auswählen" />}
        noOptionsText="Mit Enter neuen Tag erstellen"
        value={tags}
        isOptionEqualToValue={(option, value) => option.name === value.name}
        sx={{ flex: 1 }}
        onChange={onTagChange}
        filterOptions={(options, params) => {
          const filtered = filter(options, params);
          if (readOnly) {
            return filtered;
          }

          const { inputValue } = params;
          // Suggest the creation of a new value
          const isExisting = options.some(option => inputValue === option.name);
          if (inputValue !== '' && !isExisting) {
            filtered.push({
              id: '',
              name: `"${inputValue}" ${ADD_SUFFIX}`,
            });
          }

          return filtered;
        }}
      />
    </Stack>
  );
};
