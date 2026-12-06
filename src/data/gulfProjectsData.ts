import { GULF_PROJECTS_L1_L2 } from './gulfProjectsL1L2';
import { GULF_PROJECTS_L3_L4 } from './gulfProjectsL3L4';
import type { GulfProject } from '../types';

export const GULF_PROJECTS: GulfProject[] = [
  ...GULF_PROJECTS_L1_L2,
  ...GULF_PROJECTS_L3_L4,
];
