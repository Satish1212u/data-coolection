export interface PrivateAlbumFrame {
  id: string;
  src: string;
  label: string;
  alt: string;
}

export interface PrivateLetterContent {
  salutation: string;
  paragraphs: string[];
  closing: string;
}

export interface PrivateExperienceContent {
  portraitUrl: string;
  backdropUrl: string;
  albumFrames: PrivateAlbumFrame[];
  letter: PrivateLetterContent;
}
