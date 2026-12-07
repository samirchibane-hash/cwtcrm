/**
 * Stickman — cut dialogue clips out of multi-line voice takes, on WhisperX word indices
 * (from transcribe.mjs). Takes are generated one per character (Pollo bills per generation,
 * not per character), then cut here: 50 ms before the first word, and after the last word once the voice
 * has actually gone quiet (WhisperX ends words early), loudness-normalised. Writes public/stickman/<ep>/lines.json + src/stickman/<ep>-lines.json.
 *
 *   node scripts/stickman/cut-lines.mjs ep02
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {SOCIAL} from '../souheil/replicate.mjs';

/** clip id → [take, first word index, last word index, speaker]. */
const CUTS = {
  ep02: {
    i1: ['insp_all', 0, 6, 'insp'], i2a: ['insp_all', 7, 7, 'insp'], i2b: ['insp_all', 8, 13, 'insp'],
    t1a: ['tony_what', 0, 0, 'tony'], t1b: ['tony_what', 1, 1, 'tony'],
    t2a: ['tony_all', 0, 0, 'tony'], t2b: ['tony_all', 1, 7, 'tony'],
    t3a: ['tony_all', 8, 19, 'tony'], t3b: ['tony_all', 20, 24, 'tony'],
    t4: ['tony_all', 25, 32, 'tony'], t5: ['tony_all', 33, 34, 'tony'],
    n1: ['nole_all', 0, 3, 'nole'], n0a: ['nole_old', 0, 4, 'nole'], n0b: ['nole_old', 5, 6, 'nole'],
    n2a: ['nole_all', 4, 7, 'nole'], n2b: ['nole_all', 8, 12, 'nole'],
    n3a: ['nole_all', 13, 18, 'nole'], n3b: ['nole_all', 19, 24, 'nole'],
    n3c: ['nole_all', 25, 27, 'nole'], n3d: ['nole_all', 28, 31, 'nole'],
    n3e: ['nole_all', 32, 32, 'nole'], n3f: ['nole_all', 33, 35, 'nole'],
    n4a: ['nole_all', 36, 37, 'nole'], n4b: ['nole_all', 38, 44, 'nole'],
    n4c: ['nole_all', 45, 53, 'nole'], n4d: ['nole_all', 54, 55, 'nole'],
    k1: ['kid_all', 0, 1, 'kid'], k2a: ['kid_all', 2, 2, 'kid'], k2b: ['kid_all', 3, 3, 'kid'],
    k2c: ['kid_all', 4, 4, 'kid'], k2d: ['kid_all', 5, 5, 'kid'], k3: ['kid_all', 6, 9, 'kid'],
    t6a: ['tony_stop', 0, 0, 'tony'], t6b: ['tony_stop', 1, 4, 'tony'],
    k4: ['kid_fin', 0, 1, 'kid'],
    tag: ['tag', 0, 3, 'nole'],
  },
};

// Ep01 remake (2026-12-03): Nole + Micky + Mom + kid. Words WhisperX missed (a laugh, a sigh)
// are added by hand from the waveform: 5th field = {tailTo, add: [{w, s, e}]}, or a manual clip
// with no Whisper words: [take, null, null, who, {from, to, add}].
CUTS.ep01r = {
  m1: ['mom_all', 0, 3, 'mom'], m2: ['mom_all', 4, 12, 'mom'], m3: ['mom_all', 13, 22, 'mom'],
  m4: ['mom_all', 23, 26, 'mom'], m5: ['mom_all', 27, 29, 'mom'], m6: ['mom_all', 30, 32, 'mom'], m7: ['mom_all', 33, 33, 'mom'],
  k1: ['kid_all', 0, 2, 'kid'], k2: ['kid_all', 3, 4, 'kid'],
  k3: ['kid_all', null, null, 'kid', {from: 3.6, to: 5.3, add: [{w: 'Ahh.', s: 3.65, e: 4.05}, {w: 'Finally.', s: 4.55, e: 5.2}]}],
  c1: ['micky_all', 0, 8, 'micky'], c2: ['micky_all', 9, 14, 'micky'], c3: ['micky_all', 15, 15, 'micky'],
  c4: ['micky_all', 16, 23, 'micky'], c5: ['micky_all', 24, 37, 'micky'],
  c6: ['micky_all', 38, 40, 'micky', {tailTo: 15.6, add: [{w: 'Ha!', s: 15.35, e: 15.5}]}],
  c7: ['micky_all', 41, 41, 'micky'], c8: ['micky_all', 42, 54, 'micky'], c9: ['micky_all', 55, 56, 'micky'], c10: ['micky_all', 57, 60, 'micky'],
  n1: ['nole_all', 0, 0, 'nole'], n2: ['nole_all', 1, 5, 'nole'], n3: ['nole_all', 6, 6, 'nole'], n4: ['nole_all', 7, 9, 'nole'],
  n5: ['nole_all', 10, 17, 'nole'], n6: ['nole_all', 18, 32, 'nole'], n7: ['nole_all', 33, 42, 'nole'],
  // v3 pickups (2026-12-03): the brand named in full, the bulb price, DIY-but-call-me
  c11: ['micky_v3', 0, 8, 'micky'], c12: ['micky_v3', 9, 26, 'micky'],
  n8: ['nole_v3', 0, 8, 'nole'], n9: ['nole_v3', 9, 26, 'nole'],
  // v4 pickups (2026-12-04): the price as a statement; the heat question set up before the answer
  c14: ['micky_v4', 0, 21, 'micky'], c13: ['micky_v4', 22, 32, 'micky'],
  n10: ['nole_v4', 0, 10, 'nole'], m8: ['mom_v4', 0, 10, 'mom'],
};

// Ep02 remake "Legion-WHAT?!" (2026-12-04): new lines only. The rest is reused — Inspector /
// Tony / kid from ep02 (same Alice / Clyde / Gigi voices), Nole / Micky from ep01r.
CUTS.ep02r = {
  n_call: ['nole_all', 0, 3, 'nole'], n_flush: ['nole_all', 4, 15, 'nole'], n_gpm: ['nole_all', 16, 24, 'nole'], n_led: ['nole_all', 25, 43, 'nole'],
  c_bolt: ['micky_all', 0, 11, 'micky'],
  t_wall: ['tony_all', 0, 7, 'tony'], t_hook: ['tony_all', 8, 11, 'tony'],
  i_off: ['insp_all', 0, 5, 'insp', {tailTo: 2.38}],
  // WhisperX put "No," at 3.13; the waveform has it at 2.75
  i_no: ['insp_all', null, null, 'insp', {from: 2.7, to: 4.78, add: [{w: 'No,', s: 2.75, e: 3.12}, {w: "that's", s: 3.49, e: 3.85}, {w: 'mercury.', s: 3.9, e: 4.6}]}],
  k_aw: ['kid_all', 0, 2, 'kid'], k_keep: ['kid_all', 3, 7, 'kid', {tailTo: 3.68}],
  // v2 (Samir 2026-12-04): the inspector always reports E. coli; new post-break beat (gags A1+A2)
  // and Micky's bow-out (gags B2).
  i1e: ['insp_v2', 0, 7, 'insp'], i_merc: ['insp_v2', 8, 15, 'insp'],
  t_ecoli: ['tony_v2', 0, 4, 'tony'], n_call2: ['nole_v2', 0, 4, 'nole'],
  k_thirst: ['kid_v2', null, null, 'kid', {from: 0.02, to: 2.55, add: [{w: 'Uh…', s: 0.06, e: 0.55}, {w: "I'm", s: 1.06, e: 1.2}, {w: 'not', s: 1.22, e: 1.42}, {w: 'thirsty', s: 1.44, e: 1.84}, {w: 'anymore.', s: 1.86, e: 2.45}]}],
  c_sleek: ['micky_v2', null, null, 'micky', {from: 0.12, to: 2.4, add: [{w: 'Huh.', s: 0.18, e: 0.4}, {w: 'Those', s: 0.85, e: 1.05}, {w: 'are', s: 1.07, e: 1.19}, {w: 'actually', s: 1.21, e: 1.53}, {w: 'pretty', s: 1.55, e: 1.86}, {w: 'sleek.', s: 1.88, e: 2.3}]}],
  c_call: ['micky_v2', 5, 13, 'micky', {tailTo: 6.85}],
};

// Ep03 "Road Rash" (2026-12-04): RV at a campground well, 6 GPM. Reuses ep01r n1/c3/c11/n9/k3.
CUTS.ep03 = {
  k_moving: ['kid_all', 0, 4, 'kid'], k_ecoli: ['kid_all', 5, 9, 'kid', {tailTo: 4.2}],
  m_well: ['mom_all', 0, 10, 'mom'], m_road: ['mom_all', 11, 25, 'mom'], m_merc: ['mom_all', 26, 28, 'mom'],
  m_cost: ['mom_all', 29, 36, 'mom'], m_sold: ['mom_all', 37, 40, 'mom', {tailTo: 16.25}],
  c_pitch: ['micky_all', 0, 4, 'micky'], c_ride: ['micky_all', 10, 24, 'micky'], c_yearly: ['micky_all', 25, 35, 'micky'],
  c_fit: ['micky_all', null, null, 'micky', {from: 16.62, to: 18.4, add: [{w: 'Huh.', s: 16.7, e: 16.95}, {w: "Doesn't", s: 17.36, e: 17.75}, {w: 'fit.', s: 17.81, e: 18.28}]}],
  n_gpm6: ['nole_all', 0, 7, 'nole'], n_road: ['nole_all', 8, 21, 'nole'], n_led6: ['nole_all', 22, 38, 'nole'],
  t_next: ['tony_all', 0, 7, 'tony'],
  // v2 (Samir's notes): Mom called a couple guys; Micky's parts box, acknowledges Canopus, admits defeat; Nole's pitch.
  // Long takes split at their pauses so the episode can tighten the gaps.
  m_well_a: ['mom_v2', 0, 6, 'mom'], m_well_b: ['mom_v2', 7, 9, 'mom'], m_well_c: ['mom_v2', 10, 13, 'mom'], m_well_d: ['mom_v2', 14, 24, 'mom'],
  c_box: ['micky_v3', 5, 10, 'micky'], c_ride2: ['micky_all', 10, 12, 'micky'],
  c_ack_a: ['micky_v3', 11, 18, 'micky'], c_ack_b: ['micky_v3', 19, 27, 'micky'], c_ack_c: ['micky_v3', 28, 31, 'micky'],
  c_admit_a: ['micky_v3', 32, 36, 'micky'], c_admit_b: ['micky_v3', 37, 41, 'micky'], c_admit_c: ['micky_v3', 42, 51, 'micky'],
  n_pitch_a: ['nole_v2', 0, 8, 'nole'], n_pitch_b: ['nole_v2', 9, 16, 'nole'], n_pitch_c: ['nole_v2', 17, 27, 'nole'],
  k_drink: ['kid_v2', 0, 4, 'kid'],
  // v4 (Samir): "water" in the first 5 words; Tony calls Nole "water guy".
  k_water: ['kid_v3', 0, 7, 'kid'], t_next2: ['tony_v2', 0, 7, 'tony'],
  // v3 (Samir): Micky concedes the road, then does the savings math himself.
  c_brit_a: ['micky_v4', 0, 0, 'micky'], m_road2: ['mom_all', 16, 25, 'mom'], c_brit_b: ['micky_v4', 4, 14, 'micky'],
  c_save_a: ['micky_v4', 15, 15, 'micky'], c_save_b: ['micky_v4', 16, 23, 'micky'], c_save_c: ['micky_v4', 24, 36, 'micky'],
  // whispered: WhisperX hears nothing, so word times come from the silence gaps
  c_whisper: ['micky_v2', null, null, 'micky', {from: 0.0, to: 4.2, add: [{w: 'Psst.', s: 0.0, e: 0.34}, {w: 'Nole.', s: 0.67, e: 0.97}, {w: "How", s: 1.6, e: 1.75}, {w: "do", s: 1.76, e: 1.86}, {w: "I", s: 1.87, e: 1.95}, {w: "start", s: 1.96, e: 2.3}, {w: "sellin'", s: 2.32, e: 2.75}, {w: "and", s: 2.77, e: 2.9}, {w: "installin'", s: 2.92, e: 3.5}, {w: "these", s: 3.52, e: 3.72}, {w: "things?", s: 3.74, e: 4.1}]}],
};

// Week of 2026-12-09 (Bulb Busters Ep. 04 farm "f_", Ice Cold hotel "i_", Fresh Powder lodge "l_"): one take per
// character for all three episodes (wk2), split at the pauses so each episode can set its own gaps.
const H = 'hippie_all', C = 'micky_all', N = 'nole_all', G = 'gm_all', O = 'owner_all';
CUTS.wk2 = {
  // farm
  f_h1a: [H, 0, 9, 'hippie'], f_h1b: [H, 10, 13, 'hippie'], f_h1c: ['hippie_v2', 0, 9, 'hippie'],
  f_c1a: [C, 0, 1, 'micky'], f_c1b: [C, 2, 6, 'micky'], f_c1c: [C, 7, 10, 'micky'], f_c1d: [C, 11, 12, 'micky'],
  // Ep04 v2 (Samir 2026-12-06): the hippie asks how often; Micky's yearly + mercury warning sets up the goat
  f_h2: ['hippie_v2', 10, 20, 'hippie'],
  f_c2: ['micky_v2', 0, 1, 'micky'], f_c2b: ['micky_v2', 2, 13, 'micky'], f_c2c: ['micky_v2', 14, 20, 'micky'], f_c2d: ['micky_v2', 21, 23, 'micky'],
  f_c3a: [C, 15, 21, 'micky'], f_c3b: [C, 22, 28, 'micky'], f_c4: [C, 29, 31, 'micky'], f_n1: [N, 0, 1, 'nole'],
  f_c5a: [C, 32, 32, 'micky'], f_c5b: [C, 33, 40, 'micky'],
  f_h3a: [H, 28, 28, 'hippie'], f_h3b: [H, 29, 34, 'hippie'], f_h4: [H, 35, 38, 'hippie'], f_c6: [C, 41, 45, 'micky'], f_h5: [H, 39, 39, 'hippie'],
  f_n2a: [N, 2, 7, 'nole'], f_n2b: ['nole_v2', 0, 4, 'nole'], f_n2c: ['nole_v2', 5, 8, 'nole'], f_n2d: ['nole_v2', 9, 16, 'nole'], f_n3: [N, 19, 30, 'nole'],
  f_h6a: [H, 40, 45, 'hippie'], f_h6b: [H, 46, 50, 'hippie'], f_c7: [C, 46, 56, 'micky'], f_n4: ['nole_v2', 17, 22, 'nole'], f_n4b: ['nole_v2', 23, 30, 'nole'],
  f_h7: ['hippie_v3', 0, 8, 'hippie'], // v3 (Samir): "Far out" read corny
  f_c8: [C, 57, 58, 'micky'], f_h8: [H, 56, 60, 'hippie'],
  // hotel
  i_i1: ['insp_all', 0, 11, 'insp'], i_g1a: [G, 0, 5, 'gm'], i_g1b: [G, 6, 8, 'gm'], i_g1c: [G, 9, 14, 'gm'],
  i_c1a: [C, 59, 60, 'micky'], i_c1b: [C, 61, 66, 'micky'], i_c2: [C, 67, 71, 'micky'], i_n1: [N, 37, 40, 'nole'],
  i_n2a: [N, 41, 45, 'nole'], i_n2b: [N, 46, 49, 'nole'], i_n2c: [N, 50, 54, 'nole'],
  i_g2: [G, 15, 23, 'gm'],
  i_c3a: [C, 72, 78, 'micky'], i_c3b: [C, 79, 85, 'micky'], i_c3c: [C, 86, 89, 'micky'], i_c3d: [C, 90, 96, 'micky'],
  i_c4: [C, 97, 101, 'micky'],
  i_i2: ['insp_all', 12, 16, 'insp'], i_c5: [C, 102, 103, 'micky'],
  i_n3a: [N, 55, 55, 'nole'], i_n3b: [N, 56, 59, 'nole'], i_n3c: [N, 60, 71, 'nole'], i_n3d: [N, 72, 79, 'nole'],
  // WhisperX squeezed the GM's number lines ("100, 150", "1,500 to 2,250") into a fraction of their length, so the
  // clips cut her off mid-word. Spans come from silencedetect; word times are spread by spoken length.
  i_g3a: ['gm_all', null, null, 'gm', {from: 8.66, to: 12.84, add: [{w: "15", s: 8.73, e: 9.30}, {w: "bulbs", s: 9.36, e: 9.80}, {w: "a", s: 9.85, e: 10.04}, {w: "year", s: 10.06, e: 10.44}, {w: "at", s: 10.48, e: 10.73}, {w: "100,", s: 10.76, e: 11.45}, {w: "150", s: 11.53, e: 12.22}, {w: "each.", s: 12.30, e: 12.68}]}],
  i_g3b: ['gm_all', null, null, 'gm', {from: 13.03, to: 15.79, add: [{w: "That's", s: 13.10, e: 13.45}, {w: "1,500", s: 13.49, e: 14.35}, {w: "to", s: 14.44, e: 14.64}, {w: "2,250.", s: 14.66, e: 15.57}]}],
  i_g3c: ['gm_all', null, null, 'gm', {from: 15.98, to: 19.70, add: [{w: "Plus", s: 16.05, e: 16.35}, {w: "15", s: 16.39, e: 16.84}, {w: "bulb", s: 16.89, e: 17.19}, {w: "changes", s: 17.23, e: 17.68}, {w: "at", s: 17.73, e: 17.93}, {w: "45", s: 17.96, e: 18.56}, {w: "minutes", s: 18.63, e: 19.08}, {w: "a", s: 19.13, e: 19.28}, {w: "pop.", s: 19.30, e: 19.55}]}],
  i_g4: ['gm_all', null, null, 'gm', {from: 19.93, to: 20.90, add: [{w: "Every", s: 20.00, e: 20.38}, {w: "year?", s: 20.42, e: 20.74}]}],
  i_g5a: ['gm_all', null, null, 'gm', {from: 21.02, to: 22.37, add: [{w: "15", s: 21.09, e: 21.56}, {w: "of", s: 21.61, e: 21.82}, {w: "those.", s: 21.84, e: 22.21}]}],
  i_g5b: ['gm_all', null, null, 'gm', {from: 22.51, to: 23.35, add: [{w: "Today.", s: 22.58, e: 23.16}]}],
  // Ice Cold v2 (Samir 2026-12-06): the standoff, the online order, "fully integrated", Nole's jab, the hefty bill
  i_cnole: ['micky_v3', 0, 0, 'micky'], i_conline: ['micky_v3', 1, 9, 'micky'], i_conline2: ['micky_v3', 10, 12, 'micky'],
  i_nmick: ['nole_v3', 0, 0, 'nole'], i_ninteg: ['nole_v3', 1, 5, 'nole'],
  i_jab1: ['nole_v3', 6, 8, 'nole'], i_jab2: ['nole_v3', 9, 15, 'nole'], i_jab3: ['nole_v3', 16, 21, 'nole'], i_jab4: ['nole_v3', 22, 29, 'nole'],
  i_nlonger: ['nole_v3', 30, 32, 'nole'],
  // gm_v2 spans from silencedetect (WhisperX put "That's" before "Every single year" ended)
  i_gbill: ['gm_v2', null, null, 'gm', {from: 0.0, to: 2.66, add: [{w: 'So', s: 0.11, e: 0.24}, {w: 'with', s: 0.25, e: 0.42}, {w: 'yours,', s: 0.43, e: 0.9}, {w: "that's", s: 1.28, e: 1.54}, {w: 'a', s: 1.56, e: 1.68}, {w: 'hefty', s: 1.72, e: 2.12}, {w: 'bill.', s: 2.16, e: 2.55}]}],
  i_gbill2: ['gm_v2', null, null, 'gm', {from: 2.9, to: 4.48, add: [{w: 'Every', s: 3.0, e: 3.38}, {w: 'single', s: 3.42, e: 3.82}, {w: 'year.', s: 3.86, e: 4.35}]}],
  i_gled: ['gm_v2', null, null, 'gm', {from: 4.76, to: 6.92, add: [{w: "That's", s: 4.85, e: 5.1}, {w: 'why', s: 5.13, e: 5.33}, {w: "we're", s: 5.35, e: 5.57}, {w: 'going', s: 5.59, e: 6.0}, {w: 'LED.', s: 6.05, e: 6.78}]}],
  i_gtoday: ['gm_v2', null, null, 'gm', {from: 7.15, to: 9.4, add: [{w: '15', s: 7.22, e: 7.55}, {w: 'of', s: 7.58, e: 7.72}, {w: 'those.', s: 7.75, e: 8.42}, {w: 'Today.', s: 8.75, e: 9.2}]}],
  // Ep06 "Bedside Manner" (hospital, 2026-12-06)
  h_p1: ['h_patient', null, null, 'patient', {from: 0.1, to: 2.8, add: [{w: 'Is', s: 0.21, e: 0.33}, {w: 'the', s: 0.33, e: 0.45}, {w: 'water', s: 0.45, e: 0.77}, {w: 'fixed', s: 0.77, e: 1.09}, {w: 'yet?', s: 1.09, e: 1.37}, {w: "I'm", s: 1.86, e: 2.06}, {w: 'parched', s: 2.06, e: 2.48}, {w: 'here.', s: 2.48, e: 2.71}]}],
  h_p2: ['h_patient', null, null, 'patient', {from: 3.07, to: 3.97, add: [{w: "'Scuse", s: 3.12, e: 3.5}, {w: 'me!', s: 3.5, e: 3.88}]}], h_p3: ['h_patient', 10, 15, 'patient'],
  h_p4: ['h_patient', 16, 19, 'patient'], h_p5: ['h_patient', 20, 25, 'patient'],
  h_f1a: ['h_fm', 0, 2, 'fm'], h_f1b: ['h_fm', 3, 13, 'fm'], h_f2: ['h_fm', 14, 14, 'fm'], h_f3: ['h_fm', 15, 22, 'fm'],
  h_f4: ['h_fm', 23, 24, 'fm'], h_f5: ['h_fm', 25, 26, 'fm'], h_f6: ['h_fm', 27, 31, 'fm'], h_f7: ['h_fm', 32, 34, 'fm'],
  h_f8a: ['h_fm', 35, 36, 'fm'], h_f8b: ['h_fm', 37, 43, 'fm'], h_f8c: ['h_fm', 44, 48, 'fm'], h_f8d: ['h_fm', 49, 53, 'fm'],
  h_f9: ['h_fm', 54, 56, 'fm'], h_f10: ['h_fm', 57, 63, 'fm'],
  h_c1a: ['h_micky', 0, 1, 'micky'], h_c1b: ['h_micky', 2, 15, 'micky'], h_c1c: ['h_micky', 16, 18, 'micky'], h_c2: ['h_micky', 19, 23, 'micky'],
  h_c3: ['h_micky', 24, 27, 'micky'], h_c3b: ['h_micky', 28, 32, 'micky'], h_c4: ['h_micky', 33, 40, 'micky'],
  h_c5: ['h_micky', 41, 48, 'micky'], h_c5b: ['h_micky', 49, 51, 'micky'], h_c6: ['h_micky', 52, 56, 'micky'],
  h_c7a: ['h_micky', 57, 57, 'micky'], h_c7b: ['h_micky', 58, 62, 'micky'], h_c7c: ['h_micky', 63, 66, 'micky'],
  h_c8a: ['h_micky', 67, 74, 'micky'], h_c8b: ['h_micky', 75, 79, 'micky'],
  h_n1: ['h_nole', 0, 4, 'nole'], h_n1b: ['h_nole', 5, 9, 'nole'], h_n2: ['h_nole', 10, 14, 'nole'], h_n3: ['h_nole', 15, 22, 'nole'],
  h_n3b: ['h_nole', 23, 28, 'nole'], h_n4a: ['h_nole', 29, 30, 'nole'], h_n4b: ['h_nole', 31, 41, 'nole'], h_n4c: ['h_nole', 42, 48, 'nole'],
  // lodge
  l_o1a: [O, 0, 12, 'owner'], l_o1b: [O, 13, 21, 'owner'], l_c1a: [C, 104, 109, 'micky'], l_c1b: [C, 110, 115, 'micky'],
  l_o2: [O, 22, 27, 'owner'], l_o3: [O, 28, 29, 'owner'], l_n1: [N, 80, 80, 'nole'],
  l_c2: [C, 116, 119, 'micky'], l_o4: [O, 30, 34, 'owner'], l_n2a: [N, 81, 85, 'nole'], l_n2b: [N, 86, 89, 'nole'],
  l_c3a: [C, 120, 124, 'micky'], l_c3b: [C, 125, 129, 'micky'], l_c4a: [C, 130, 132, 'micky'], l_c4b: [C, 133, 137, 'micky'],
  l_o5: [O, 35, 37, 'owner'], l_n3a: [N, 90, 96, 'nole'], l_n3b: [N, 97, 98, 'nole'], l_n3c: [N, 99, 100, 'nole'],
  l_o6: [O, 38, 40, 'owner'], l_n4a: [N, 101, 107, 'nole'], l_n4b: [N, 108, 111, 'nole'], l_o7: [O, 41, 42, 'owner'],
  // the kids are cast per episode (Samir 2026-12-06): word times from silencedetect (WhisperX misplaces "Mmm")
  i_k1: ['pjgirl_all', null, null, 'pjgirl', {from: 0.12, to: 0.8, add: [{w: "I'm", s: 0.17, e: 0.36}, {w: 'good.', s: 0.39, e: 0.69}]}],
  i_k2: ['pjgirl_all', null, null, 'pjgirl', {from: 1.18, to: 3.2, add: [{w: 'Mmm,', s: 1.23, e: 1.8}, {w: 'crunchy.', s: 2.35, e: 3.1}]}],
  l_k1: ['skigirl_all', null, null, 'skigirl', {from: 0.12, to: 2.55, add: [{w: 'Dad,', s: 0.17, e: 0.54}, {w: 'can', s: 1.11, e: 1.32}, {w: 'I', s: 1.34, e: 1.42}, {w: 'have', s: 1.44, e: 1.66}, {w: 'cocoa', s: 1.68, e: 2.1}, {w: 'yet?', s: 2.12, e: 2.44}]}],
  l_k4: ['skigirl_all', null, null, 'skigirl', {from: 2.97, to: 4.95, add: [{w: 'Mmm.', s: 3.02, e: 3.48}, {w: 'Worth', s: 4.03, e: 4.33}, {w: 'the', s: 4.35, e: 4.47}, {w: 'wait.', s: 4.49, e: 4.83}]}],
  l_c5a: [C, 138, 139, 'micky'], l_c5b: [C, 140, 142, 'micky'], l_c5c: [C, 143, 147, 'micky'], l_o8: [O, 43, 45, 'owner'],
};

/** 16-bit mono PCM from a take's .full.wav (finds the data chunk). */
const pcmCache = {};
const pcm = (file) => {
  if (pcmCache[file]) return pcmCache[file];
  const b = fs.readFileSync(file);
  let o = 12, rate = 48000;
  while (o < b.length - 8) {
    const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4);
    if (id === 'fmt ') rate = b.readUInt32LE(o + 12);
    if (id === 'data') return (pcmCache[file] = {s: new Int16Array(b.buffer.slice(b.byteOffset + o + 8, b.byteOffset + o + 8 + n)), rate});
    o += 8 + n + (n % 2);
  }
  throw new Error(`no data chunk in ${file}`);
};
/**
 * WhisperX often ends the last word early (numbers, trailing consonants, "pop"), and a clip cut at its end
 * clips the voice (Samir 2026-12-06: lines "getting cut off"). Walk forward from the word's end until the
 * voice has been quiet for 120 ms (below -40 dBFS), never past `limit`; add 80 ms of air.
 */
const voiceEnd = (file, from, limit) => {
  const {s, rate} = pcm(file);
  const win = Math.round(rate * 0.01), need = 12, thr = 32768 * 10 ** (-40 / 20);
  let quiet = 0, t = from;
  for (let i = Math.round(from * rate); i + win < s.length && i / rate < limit; i += win) {
    let sum = 0;
    for (let j = i; j < i + win; j++) sum += s[j] * s[j];
    if (Math.sqrt(sum / win) < thr) { if (++quiet >= need) break; } else { quiet = 0; t = (i + win) / rate; }
  }
  return Math.min(limit, t + 0.08);
};

/** The mirror of voiceEnd: walk back from the first word's start to the real onset (WhisperX starts words late). */
const voiceStart = (file, from, floor) => {
  const {s, rate} = pcm(file);
  const win = Math.round(rate * 0.01), need = 8, thr = 32768 * 10 ** (-40 / 20);
  let quiet = 0, t = from;
  for (let i = Math.round(from * rate) - win; i > 0 && i / rate > floor; i -= win) {
    let sum = 0;
    for (let j = i; j < i + win; j++) sum += s[j] * s[j];
    if (Math.sqrt(sum / win) < thr) { if (++quiet >= need) break; } else { quiet = 0; t = i / rate; }
  }
  return Math.max(floor, t - 0.05);
};

const ep = process.argv[2];
const A = path.join(SOCIAL, 'public/stickman', ep, 'audio');
const ff = (args) => execFileSync('npx', ['remotion', 'ffmpeg', '-y', '-loglevel', 'error', ...args], {cwd: SOCIAL});
const out = {};
for (const [id, [take, a, b, who, x = {}]] of Object.entries(CUTS[ep])) {
  const all = JSON.parse(fs.readFileSync(path.join(A, `${take}.words.json`), 'utf8'));
  const manual = a == null;
  const next = manual ? null : all[b + 1];
  const prevW = manual ? null : all[a - 1];
  const t0 = manual ? x.from : voiceStart(path.join(A, `${take}.full.wav`), all[a].s, prevW ? prevW.e + 0.03 : 0);
  // never bleed into the next word of the take
  const full = path.join(A, `${take}.full.wav`);
  const limit = manual ? 0 : next ? next.s - 0.04 : all[b].e + 0.9;
  const t1 = manual ? x.to : x.tailTo ?? Math.max(Math.min(all[b].e + 0.12, limit), voiceEnd(full, all[b].e, limit));
  const dur = t1 - t0;
  ff(['-ss', t0.toFixed(3), '-t', dur.toFixed(3), '-i', path.join(A, `${take}.full.wav`), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', '48000', '-ac', '1', path.join(A, `${id}.wav`)]);
  const words = [...(manual ? [] : all.slice(a, b + 1)), ...(x.add ?? [])].map((w) => ({w: w.w, s: +(w.s - t0).toFixed(3), e: +(Math.min(w.e, t1) - t0).toFixed(3)}));
  out[id] = {who, file: `stickman/${ep}/audio/${id}.wav`, dur: +dur.toFixed(3), words};
  console.log(`  ${id.padEnd(4)} ${who.padEnd(4)} ${dur.toFixed(2)}s  ${words.map((w) => w.w).join(' ')}`);
}
fs.writeFileSync(path.join(SOCIAL, 'public/stickman', ep, 'lines.json'), JSON.stringify(out, null, 1));
fs.writeFileSync(path.join(SOCIAL, `src/stickman/${ep}-lines.json`), JSON.stringify(out, null, 1));
