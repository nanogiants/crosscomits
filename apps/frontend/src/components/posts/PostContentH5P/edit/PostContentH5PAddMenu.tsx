import { FormControl, InputLabel, Select } from '@mui/material';
import MenuItem from '@mui/material/MenuItem';
import { FunctionComponent } from 'react';

import { GetAllH5PContentResponseDTO } from '../../../../services/api/h5p';

interface Props {
  options: GetAllH5PContentResponseDTO[];
  onAdd: (contentId: string) => void;
}

export const PostContentH5PAddMenu: FunctionComponent<Props> = ({ onAdd, options }) => {
  return (
    <FormControl fullWidth>
      <InputLabel>H5P auswählen</InputLabel>
      <Select value={''} label="Hymn auswählen" onChange={e => onAdd(e.target.value)}>
        {options.map(item => (
          <MenuItem key={item.contentId} value={item.contentId}>
            {item.title}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
