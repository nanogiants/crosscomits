import { H5PContent } from '../../../../services/api/posts';

export interface H5PContentEdit {
  type: 'h5p';
  value: H5PContent['value'] | null;
}
