import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
/** Ads play muted in feed; nothing here carries audio. */
Config.setChromiumOpenGlRenderer('angle');
