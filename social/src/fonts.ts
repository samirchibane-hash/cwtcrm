/**
 * The brand kit specifies **Aeonik** (Bold | Medium | Regular | Light). Aeonik is a
 * commercial licence and no font files ship with this repo, so the pipeline renders in
 * Figtree — a geometric grotesque with the same wide apertures and near-circular bowls,
 * the closest free stand-in at display sizes.
 *
 * TO USE THE REAL AEONIK: drop the .woff2 files in public/fonts/, then replace the body
 * of this file with a @font-face registration pointing at staticFile(), keeping the
 * `SANS` export. Nothing else needs to change — every component reads this constant.
 */
import {loadFont} from '@remotion/google-fonts/Figtree';

const {fontFamily} = loadFont('normal', {
  weights: ['400', '500', '700', '800'],
  subsets: ['latin'],
});

export const SANS = fontFamily;
