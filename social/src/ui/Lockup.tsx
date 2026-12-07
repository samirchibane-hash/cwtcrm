import React from 'react';
import {Img, staticFile} from 'remotion';

/**
 * The real lockup, exported from the Canopus Tech Figma file (brand kit, node 332:20).
 *
 * `white` is a knock-out derived from the same artwork for photography and colour
 * grounds — the published posts put the white lockup over photos and the blue one over
 * light grounds. Native aspect ratio is 843×254 (3.319:1); pass `width` only.
 */
export const Lockup: React.FC<{
  width?: number;
  white?: boolean;
  style?: React.CSSProperties;
}> = ({width = 300, white, style}) => (
  <Img
    src={staticFile(white ? 'brand/canopus-lockup-white.png' : 'brand/canopus-lockup.png')}
    style={{width, height: width / 3.319, display: 'block', ...style}}
  />
);
