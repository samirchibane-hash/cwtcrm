import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLOR, LAYOUT, RADIUS} from '../brand';
import {rise, stagger, SNAP} from '../motion';
import {Headline, Strong} from './Text';

/**
 * Efficacy, in the card-stack layout Canopus already publishes. Shared by every ad that
 * carries the efficacy beat so the wording can only be approved once.
 *
 * Wording is verbatim from products.ts EFFICACY — the verbs are load-bearing. The headline
 * deliberately makes no efficacy claim of its own: an earlier cut read "What the light
 * takes out", which implies physical removal. UV-C inactivates, it does not filter, and
 * an OEM engineer is exactly the reader who notices the difference.
 * Viruses dropped at Samir's request 2026-09-29.
 */
export const EfficacyCards: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const G = LAYOUT.gutter;
  const rows = [
    ['Bacteria', `Inactivates E-coli, Legionella and Salmonella by at least 99.99%.`],
    ['Microbial cysts', `Treats Giardia, Cryptosporidium and Microsporidia.`],
  ] as const;
  return (
    <>
      <Headline style={{position: 'absolute', top: 128, left: G, width: 900, ...rise(frame, fps, {config: SNAP})}}>
        Built for
        <br />
        <Strong>what&rsquo;s in the water.</Strong>
      </Headline>
      {rows.map(([title, line], i) => (
        <div
          key={title}
          style={{
            position: 'absolute',
            top: 420 + i * 262,
            left: G,
            width: 900,
            padding: '40px 48px',
            borderRadius: RADIUS.lg,
            background: COLOR.paper,
            border: `1.5px solid ${COLOR.line}`,
            boxShadow: '0 12px 30px rgba(28,102,152,0.10)',
            ...rise(frame, fps, {delay: 5 + stagger(i, 6), config: SNAP}),
          }}
        >
          <div style={{fontSize: 38, fontWeight: 800, color: COLOR.orange}}>{title}</div>
          <div style={{fontSize: 30, fontWeight: 400, color: COLOR.ink, marginTop: 10, lineHeight: 1.35}}>
            {line}
          </div>
        </div>
      ))}
    </>
  );
};
