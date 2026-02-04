import { ArticleLinkContent, ArticleTextContent } from '../../../../services/api/posts';

export interface ArticleTextContentEdit {
  type: 'text';
  value: ArticleTextContent['value'] | null;
}

export interface ArticleLinkContentEdit {
  type: 'link';
  value: ArticleLinkContent['value'] | null;
}

export type ArticleContentEdit = ArticleTextContentEdit | ArticleLinkContentEdit;
