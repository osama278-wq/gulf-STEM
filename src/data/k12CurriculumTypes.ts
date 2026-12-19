/**
 * K-12 STEM & PjBL Curriculum Studio — data model.
 *
 * Every curriculum project (KG → Grade 12) is stored as one CurriculumProject record.
 * The planner, coverage map, project library, safety/tier checks and pack exporter
 * all read from this single shape.
 */
import type { BilingualText } from '../types';

/** Hardware tiers, one per grade band. Higher tiers include everything below them. */
export type HardwareTier =
  | 'T0_unplugged' // KG: unplugged computational thinking, floor robots
  | 'T1_modular_blocks' // G1: plug-and-play sensors, PictoBlox / Scratch
  | 'T2_sim_series' // G2: Tinkercad first, simple 5V series circuits
  | 'T3_breadboard_blocks_text' // G3: breadboard wiring, Tinkercad Blocks + Text
  | 'T4_arduino_ide' // G4: Arduino C++, Serial Monitor / Plotter
  | 'T5_multisensor_logging' // G5: several sensors, calibration, displays
  | 'T6_esp32_iot' // G6–9: ESP32 3.3V, Wi-Fi dashboards
  | 'T7_esp32_systems'; // G10–12: MQTT, control systems, capstones

export const HARDWARE_TIER_ORDER: HardwareTier[] = [
  'T0_unplugged',
  'T1_modular_blocks',
  'T2_sim_series',
  'T3_breadboard_blocks_text',
  'T4_arduino_ide',
  'T5_multisensor_logging',
  'T6_esp32_iot',
  'T7_esp32_systems',
];

export type CurriculumFramework =
  | 'cambridge_0097' // Cambridge Primary Science (school framework adaptation)
  | 'cambridge_lower_secondary'
  | 'gcc';

/** Cambridge Primary Science "Thinking and Working Scientifically" strands. */
export type TwsStrand =
  | 'models_representations'
  | 'enquiry_purpose_planning'
  | 'carrying_out_enquiry'
  | 'analysis_evaluation_conclusions';

export interface CurriculumObjectiveRef {
  framework: CurriculumFramework;
  /** Unit as named in the school's Science Curriculum Framework 2026–2027. */
  unit: BilingualText;
  /** Objective codes inside that unit, e.g. ['5.1', '5.2', '5.3']. */
  codes: string[];
}

export type BoardType = 'none' | 'arduino_uno' | 'esp32_devkit';

export interface ComponentItem {
  name: string;
  qtyPerTeam: number;
}

export type PinDirection = 'in' | 'out' | 'power' | 'bus';

export interface PinMapEntry {
  /** Board pin, e.g. 'A0', 'D9', 'GPIO34'. */
  pin: string;
  connectsTo: string;
  direction: PinDirection;
  /** Signal voltage seen on the board pin. */
  signalVoltage: 3.3 | 5;
  /** Level shifter / divider present between a 5V part and a 3.3V pin. */
  protection?: 'divider' | 'level_shifter';
  note?: BilingualText;
}

export type PjblStep = 'launch_predict' | 'simulate' | 'build_test' | 'present_reflect';

export interface LessonSegment {
  step: PjblStep;
  /** Suggested duration; teachers adjust to their timetable. */
  minutes: number;
  teacherNotes: BilingualText;
  studentTask: BilingualText;
}

export interface CurriculumProject {
  id: string;
  /** 0 = KG. */
  grade: number;
  semester: 1 | 2;
  /** Running number in the school's sequence (1–12 for Grades 1–6). */
  sequenceNo: number;
  title: BilingualText;
  drivingQuestion: BilingualText;
  objectives: CurriculumObjectiveRef[];
  twsStrands: TwsStrand[];
  stemConcepts: BilingualText;
  vocabulary: BilingualText[];
  gulfContext?: BilingualText;
  tier: HardwareTier;
  board: BoardType;
  software: string[];
  components: ComponentItem[];
  pinMap: PinMapEntry[];
  safetyChecks: BilingualText[];
  simulation: { tool: 'tinkercad' | 'wokwi' | 'none'; note: BilingualText };
  lessons: LessonSegment[];
  differentiation: { support: BilingualText; core: BilingualText; extension: BilingualText };
  rubricId: string;
  status: 'draft' | 'reviewed' | 'published';
}

export interface GradeBand {
  id: string;
  grades: number[];
  tier: HardwareTier;
  /** 'school_plan' = in the school's adopted plan; 'proposed' = planned extension. */
  source: 'school_plan' | 'existing_app' | 'proposed';
  title: BilingualText;
  hardwareApproach: BilingualText;
}

export interface RubricCriterion {
  id: string;
  name: BilingualText;
  levels: BilingualText[];
}

export interface Rubric {
  id: string;
  name: BilingualText;
  criteria: RubricCriterion[];
}
