/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

/// <reference path="../raw.d.ts" />
import articulationLines from '../../../../standard/golden/articulation_lines.json?raw';
import dynamicsSize from '../../../../standard/golden/dynamics_size.json?raw';
import energyPale from '../../../../standard/golden/energy_pale.json?raw';
import energyRedGreen from '../../../../standard/golden/energy_red_green.json?raw';
import energySaturatedRed from '../../../../standard/golden/energy_saturated_red.json?raw';
import harmonyZones from '../../../../standard/golden/harmony_zones.json?raw';
import pitchVerticalAscending from '../../../../standard/golden/pitch_vertical_ascending.json?raw';
import pitchVerticalMirror from '../../../../standard/golden/pitch_vertical_mirror.json?raw';
import timbreRoundVsAngular from '../../../../standard/golden/timbre_round_vs_angular.json?raw';
import timbreWarmthShift from '../../../../standard/golden/timbre_warmth_shift.json?raw';
import timeOnsetDuration from '../../../../standard/golden/time_onset_duration.json?raw';
import timeRestGap from '../../../../standard/golden/time_rest_gap.json?raw';
import valenceDarkBlue from '../../../../standard/golden/valence_dark_blue.json?raw';
import valenceLightYellow from '../../../../standard/golden/valence_light_yellow.json?raw';
import voiceGroupingOctaveLeap from '../../../../standard/golden/voice_grouping_octave_leap.json?raw';
import voiceGroupingTwoClusters from '../../../../standard/golden/voice_grouping_two_clusters.json?raw';
import type { Project } from '../model/project';

// los casos dorados de standard/golden; el autor los aprobó escuchándolos en P-0.3

export interface GoldenCase {
  case: string;
  status: 'provisional' | 'approved';
  rules: string[];
  description: string;
  expected: string;
  project: Project;
}

const RAW: Record<string, string> = {
  time_onset_duration: timeOnsetDuration,
  time_rest_gap: timeRestGap,
  pitch_vertical_ascending: pitchVerticalAscending,
  pitch_vertical_mirror: pitchVerticalMirror,
  voice_grouping_two_clusters: voiceGroupingTwoClusters,
  voice_grouping_octave_leap: voiceGroupingOctaveLeap,
  articulation_lines: articulationLines,
  harmony_zones: harmonyZones,
  valence_light_yellow: valenceLightYellow,
  valence_dark_blue: valenceDarkBlue,
  energy_saturated_red: energySaturatedRed,
  energy_pale: energyPale,
  energy_red_green: energyRedGreen,
  timbre_round_vs_angular: timbreRoundVsAngular,
  timbre_warmth_shift: timbreWarmthShift,
  dynamics_size: dynamicsSize,
};

export const GOLDEN: Readonly<Record<string, GoldenCase>> = Object.fromEntries(
  Object.entries(RAW).map(([name, text]) => [name, JSON.parse(text) as GoldenCase]),
);
