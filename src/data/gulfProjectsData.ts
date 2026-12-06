import { GULF_PROJECTS_L1_L2 } from './gulfProjectsL1L2';
import { GULF_PROJECTS_L3_L4 } from './gulfProjectsL3L4';
import { SIGNATURE_PROJECTS } from './signatureProjectsData';
import type { GulfProject } from '../types';

export const GULF_PROJECTS: GulfProject[] = [
  ...SIGNATURE_PROJECTS,
  ...GULF_PROJECTS_L1_L2,
  ...GULF_PROJECTS_L3_L4,
];

export { SIGNATURE_PROJECTS, FLAGSHIP_PROJECT } from './signatureProjectsData';
