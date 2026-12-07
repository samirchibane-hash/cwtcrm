import React from 'react';
import {Composition, Still} from 'remotion';
import {Ep01 as StickmanEp01, EP01_FRAMES} from './stickman/Ep01';
import {Ep02 as StickmanEp02, EP02_FRAMES} from './stickman/Ep02';
import {Ep01R as StickmanEp01R, EP01R_FRAMES} from './stickman/Ep01R';
import {Ep01R2 as StickmanEp01R2, EP01R2_FRAMES} from './stickman/Ep01R2';
import {Ep02R as StickmanEp02R, EP02R_FRAMES} from './stickman/Ep02R';
import {Ep03 as StickmanEp03, EP03_FRAMES} from './stickman/Ep03';
import {Ep04 as StickmanEp04, EP04} from './stickman/Ep04';
import {Ep05 as StickmanEp05, EP05} from './stickman/Ep05';
import {Ep07 as StickmanEp07, EP07} from './stickman/Ep07';
import {Ep06 as StickmanEp06, EP06} from './stickman/Ep06';
import {framesOf as bbFrames} from './stickman/bb';
import {CoverEp01, CoverEp04, CoverEp05, CoverEp06, CoverEp07} from './stickman/Cover';
import {CAST_FRAMES, CastEp02, CastWk2, CastTwoShot, RigTest as StickmanRigTest, RIGTEST_FRAMES} from './stickman/RigTest';
import {FPS} from './brand';
import {Square, Story, Email, TOTAL, EMAIL_HEAD_START} from './compositions/MercuryFree';
import {
  Square as AppSquare,
  Story as AppStory,
  Email as AppEmail,
  TOTAL as APP_TOTAL,
  EMAIL_HEAD_START as APP_HEAD_START,
} from './compositions/Applications';
import {
  Square as RvSquare,
  Story as RvStory,
  Email as RvEmail,
  TOTAL as RV_TOTAL,
  EMAIL_HEAD_START as RV_HEAD_START,
} from './compositions/RvGalley';
import {
  Square as PouSquare,
  Story as PouStory,
  Email as PouEmail,
  TOTAL as POU_TOTAL,
  EMAIL_HEAD_START as POU_HEAD_START,
} from './compositions/PointOfUse';
import {
  Square as LedSquare,
  Story as LedStory,
  Email as LedEmail,
  TOTAL as LED_TOTAL,
} from './compositions/LedLife';
import {LedSwapDebug, LedSwapFilm, SWAP} from './compositions/LedSwap';
import {UnitTurntable} from './compositions/UnitTurntable';
import {PointOfUseThumbnail} from './compositions/Thumbnails';
import {
  ThanksgivingSquare,
  ThanksgivingStory,
  ThanksgivingKitchenSquare,
  ThanksgivingKitchenStory,
  ThanksgivingToastSquare,
  ThanksgivingToastStory,
} from './compositions/Thanksgiving';
import {ModelTurntable, ModelCutout, LineupAll, TURN_FRAMES} from './compositions/Lineup';
import {LINEUP} from './three/Lineup';
import {SouheilEdit, SouheilProps} from './souheil/SouheilEdit';
import type {Edit} from './souheil/timeline';
import {buildTimeline} from './souheil/timeline';
import {staticFile} from 'remotion';

/**
 * Souheil personal-brand videos. Add a slug here once scripts/souheil/cut.mjs has written
 * public/souheil/<slug>/edit.json. Ids: Souheil-<n>-<Theme>-<Story|Feed>.
 */
const SOUHEIL_VIDEOS = ['souheil-1', 'souheil-2', 'souheil-3', 'souheil-4', 'souheil-5', 'souheil-6'];
const SOUHEIL_THEMES = [
  ['paper', 'Paper'],
  ['ink', 'Ink'],
] as const;
const SOUHEIL_FORMATS = [
  ['Story', 1080, 1920],
  ['Feed', 1080, 1350],
] as const;
const loadSouheilEdit = async ({props}: {props: SouheilProps}) => {
  const edit: Edit = await fetch(staticFile(`souheil/${props.slug}/edit.json`)).then((r) => r.json());
  return {durationInFrames: buildTimeline(edit, FPS).total, props: {...props, edit}};
};

/**
 * Every deliverable is registered here. Naming: <Campaign>-<Format>.
 * Square = feed (IG/FB/LinkedIn) · Story = Stories/Reels · Email = GIF for outreach.
 */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="MercuryFree-Square" component={Square} durationInFrames={TOTAL} fps={FPS} width={1080} height={1080} />
    <Composition id="MercuryFree-Story" component={Story} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition
      id="MercuryFree-Email"
      component={Email}
      durationInFrames={TOTAL - EMAIL_HEAD_START}
      fps={FPS}
      width={600}
      height={600}
    />
    <Composition id="Applications-Square" component={AppSquare} durationInFrames={APP_TOTAL} fps={FPS} width={1080} height={1080} />
    <Composition id="Applications-Story" component={AppStory} durationInFrames={APP_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition
      id="Applications-Email"
      component={AppEmail}
      durationInFrames={APP_TOTAL - APP_HEAD_START}
      fps={FPS}
      width={600}
      height={600}
    />
    <Composition id="RvGalley-Square" component={RvSquare} durationInFrames={RV_TOTAL} fps={FPS} width={1080} height={1080} />
    <Composition id="RvGalley-Story" component={RvStory} durationInFrames={RV_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition
      id="RvGalley-Email"
      component={RvEmail}
      durationInFrames={RV_TOTAL - RV_HEAD_START}
      fps={FPS}
      width={1080}
      height={1080}
    />
    <Composition id="Dev-LedSwap-Debug" component={LedSwapDebug} defaultProps={{hideHood: false, side: -1}} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    <Composition id="LedSwap-Film" component={LedSwapFilm} durationInFrames={SWAP.total} fps={FPS} width={1080} height={1080} />
    <Composition id="LedLife-Square" component={LedSquare} durationInFrames={LED_TOTAL} fps={FPS} width={1080} height={1080} />
    <Composition id="LedLife-Story" component={LedStory} durationInFrames={LED_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="LedLife-Email" component={LedEmail} durationInFrames={LED_TOTAL} fps={FPS} width={600} height={600} />
    <Composition id="PointOfUse-Square" component={PouSquare} durationInFrames={POU_TOTAL} fps={FPS} width={1080} height={1080} />
    <Composition id="PointOfUse-Story" component={PouStory} durationInFrames={POU_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition
      id="PointOfUse-Email"
      component={PouEmail}
      durationInFrames={POU_TOTAL - POU_HEAD_START}
      fps={FPS}
      width={1080}
      height={1080}
    />
    <Composition id="Thanksgiving-Square" component={ThanksgivingSquare} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    <Composition id="Thanksgiving-Story" component={ThanksgivingStory} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Thanksgiving-Kitchen-Square" component={ThanksgivingKitchenSquare} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    <Composition id="Thanksgiving-Kitchen-Story" component={ThanksgivingKitchenStory} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Thanksgiving-Toast-Square" component={ThanksgivingToastSquare} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    <Composition id="Thanksgiving-Toast-Story" component={ThanksgivingToastStory} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="PointOfUse-Thumbnail" component={PointOfUseThumbnail} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    {/* C-UV200 line from CAD (Lineup.tsx) — reference renders, not ads. */}
    {LINEUP.map((m) => (
      <Composition key={`cut-${m.id}`} id={`Cutout-${m.id}`} component={ModelCutout} defaultProps={{id: m.id}} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    ))}
    {LINEUP.map((m) => (
      <Composition
        key={m.id}
        id={`Model-${m.id}`}
        component={ModelTurntable}
        defaultProps={{id: m.id}}
        durationInFrames={TURN_FRAMES}
        fps={FPS}
        width={1080}
        height={1080}
      />
    ))}
    <Composition id="Lineup-All" component={LineupAll} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    {/* Parker private-label proposal — same CAD in Parker yellow with the Parker sticker (Livery.tsx). */}
    {LINEUP.map((m) => (
      <Composition
        key={m.id}
        id={`Parker-Model-${m.id}`}
        component={ModelTurntable}
        defaultProps={{id: m.id, livery: 'parker' as const}}
        durationInFrames={TURN_FRAMES}
        fps={FPS}
        width={1080}
        height={1080}
      />
    ))}
    <Composition id="Parker-Lineup-All" component={LineupAll} defaultProps={{livery: 'parker' as const}} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    {/* US Water Systems private label — black housing, full-width PulsarLED label per model (Livery.tsx). */}
    {LINEUP.map((m) => (
      <Composition
        key={m.id}
        id={`USWater-Model-${m.id}`}
        component={ModelTurntable}
        defaultProps={{id: m.id, livery: 'uswater' as const}}
        durationInFrames={TURN_FRAMES}
        fps={FPS}
        width={1080}
        height={1080}
      />
    ))}
    <Composition id="USWater-Lineup-All" component={LineupAll} defaultProps={{livery: 'uswater' as const}} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    {/* Dev check for the CAD model — not a deliverable. */}
    <Composition id="Dev-UnitTurntable" component={UnitTurntable} durationInFrames={120} fps={FPS} width={1080} height={1080} />
    {SOUHEIL_VIDEOS.flatMap((slug) =>
      SOUHEIL_THEMES.flatMap(([theme, T]) =>
        SOUHEIL_FORMATS.map(([fmt, w, h]) => (
          <Composition
            key={`${slug}-${theme}-${fmt}`}
            id={`Souheil-${slug.replace('souheil-', '')}-${T}-${fmt}`}
            component={SouheilEdit}
            durationInFrames={300}
            fps={FPS}
            width={w}
            height={h}
            defaultProps={{slug, theme} as SouheilProps}
            calculateMetadata={loadSouheilEdit}
          />
        )),
      ),
    )}
    {/* Canopus Stickman series — Nole, the Canopus tech. Ep01: 2 GPM under a family's sink. */}
    <Composition id="Stickman-Ep01-Story" component={StickmanEp01} durationInFrames={EP01_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* Ep02: 4 GPM on a fast-food soda fountain's feed (Legionella). */}
    <Composition id="Stickman-Ep02-Story" component={StickmanEp02} durationInFrames={EP02_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* Ep01 remake "Boil Notice": rigged cast — Nole vs Micky, Mom picks the 2 GPM. */}
    <Composition id="Stickman-Ep01R-Story" component={StickmanEp01R} durationInFrames={EP01R_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Stickman-Ep01R2-Story" component={StickmanEp01R2} durationInFrames={EP01R2_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Stickman-Ep02R-Story" component={StickmanEp02R} durationInFrames={EP02R_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* Ep03 "Road Rash": 6 GPM on an RV at a campground with an E. coli well. */}
    <Composition id="Stickman-Ep03-Story" component={StickmanEp03} durationInFrames={EP03_FRAMES} fps={FPS} width={1080} height={1920} />
    {/* Bulb Busters covers: frame 0 of the posted video (skill references/thumbnails.md). */}
    <Composition id="Stickman-Ep04-Story" component={StickmanEp04} durationInFrames={bbFrames(EP04)} fps={FPS} width={1080} height={1920} />
    <Composition id="Stickman-Ep05-Story" component={StickmanEp05} durationInFrames={bbFrames(EP05)} fps={FPS} width={1080} height={1920} />
    <Composition id="Stickman-Ep06-Story" component={StickmanEp06} durationInFrames={bbFrames(EP06)} fps={FPS} width={1080} height={1920} />
    <Composition id="Stickman-Ep07-Story" component={StickmanEp07} durationInFrames={bbFrames(EP07)} fps={FPS} width={1080} height={1920} />
    <Still id="BulbBusters-Cover-Ep01" component={CoverEp01} width={1080} height={1920} />
    <Still id="BulbBusters-Cover-Ep04" component={CoverEp04} width={1080} height={1920} />
    <Still id="BulbBusters-Cover-Ep05" component={CoverEp05} width={1080} height={1920} />
    <Still id="BulbBusters-Cover-Ep06" component={CoverEp06} width={1080} height={1920} />
    <Still id="BulbBusters-Cover-Ep07" component={CoverEp07} width={1080} height={1920} />
    {/* Rig motion test: Nole (H2Overlords tech) as a cutout puppet. */}
    <Composition id="Stickman-RigTest-Nole" component={StickmanRigTest} durationInFrames={RIGTEST_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Stickman-Cast-TwoShot" component={CastTwoShot} durationInFrames={CAST_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Stickman-Cast-Wk2" component={CastWk2} durationInFrames={CAST_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Stickman-Cast-Ep02" component={CastEp02} durationInFrames={CAST_FRAMES} fps={FPS} width={1080} height={1920} />
  </>
);
