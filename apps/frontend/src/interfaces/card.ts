export interface CrosscomITSCardProps {
  title: string;
  subheader: string;
  image: string;
  imageSet?: CrosscomITSCardImageSetProps[];
  published: boolean;
  id: string;
}

export interface CrosscomITSCardImageSetProps {
  alt: string;
  image: string;
  cols: number;
  rows: number;
}
