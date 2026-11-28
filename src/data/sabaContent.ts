import type { PrivateExperienceContent } from '../types/privateContent';

export const SABA_EXPERIENCE_CONTENT: PrivateExperienceContent = {
  portraitUrl: '/assets/saba-dp.png',
  backdropUrl: '/assets/saba-album.png',
  albumFrames: [
    {
      id: 'primary',
      src: '/assets/saba-album-second.png',
      label: 'Memory I',
      alt: 'Saba golden sunset moments photo collage album',
    },
    {
      id: 'second',
      src: '/assets/saba-album.png',
      label: 'Memory II',
      alt: 'Saba cinematic golden-hour double-exposure friendship photo album',
    },
  ],
  letter: {
    salutation: 'Dear Saba,',
    paragraphs: [
      "After a long time, I finally found a friend like you, and I'm genuinely happy to have you in my life.",
      'One thing I really like about you is that whenever I talk to you, I feel better and happier. Somehow, our conversations give me positive energy and motivate me to do something new and creative.',
      "Having a female best friend is special in its own way, and I'm glad I found someone like you with whom I can share my thoughts and simply be myself.",
      "This little website is just my way of expressing how much I appreciate our friendship. I hope you like the design, the little surprises, and everything I've created for you.",
      'I hope everything is going well in your life and that our friendship always remains this beautiful.',
      'Keep smiling, stay happy, and never change the wonderful person you are.',
    ],
    closing: 'Best Friends, Forever & Always. ♡',
  },
};
