import { HymnContent } from '../../../../services/api/posts';

export interface HymnContentEdit {
  type: 'hymn';
  value: HymnContent['value'] | null;
}
