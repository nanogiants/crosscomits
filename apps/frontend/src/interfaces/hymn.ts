export interface HymnConfig {
  display_bookmark: boolean;
  _: GeneratedType;
  lang_flag: string;
  pathList: PathList[];
  novel: Novel;
  updated_at: string;
  created_at: string;
  onchange: unknown;
  selected_path: string;
  key: [string, string]; // [app_key, user_key]
  app: string; // app_key
  user: string; // user_key
  type?: 'iframe';
}

export interface GeneratedType {
  access: Access;
  creator: string;
  realm: string;
}

export interface Access {
  get: string;
  set: string;
  del: string;
}

export interface PathList {
  name: string;
  content: string[];
}

export interface Novel {
  container: string;
  title: string;
  cover_img: string;
  description: string;
  inner: Inner[];
  id: string;
}

export interface Inner {
  container: string;
  title: string;
  inner: unknown;
  id: string;
  icon?: string;
  ignore?: [string, string, [string, Ignore, string[]]];
}

export interface Ignore {
  name: string;
  url: string;
}
