import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createInitialStudioState } from '../data/seedState.ts';
import {
  applyAddNotebook,
  applyPredict,
  applyRecordSafetyAlert,
  applyStage,
  applyTeacherReviewNotebook,
  applyVerifyHardwareSilicon,
  getCurrentPrimmStage,
  normaliseState,
} from '../lib/studioReducer.ts';
import { computeXp } from '../lib/xp.ts';
import type {
  AuthSession,
  BilingualText,
  CohortSettings,
  CohortStudentSummary,
  StudioState,
} from '../types.ts';

export const DEFAULT_COHORT_CODE = 'OMAN-STEM-11A';
export const DEFAULT_TEACHER_ACCESS_CODE = 'ENG-OSAMA-2026';

export interface CohortRecord {
  id: string;
  joinCode: string;
  name: BilingualText;
  settings: CohortSettings;
  createdAt: string;
}

export interface AuthResultOk {
  ok: true;
  session: AuthSession;
  state: StudioState;
  cohortSettings: CohortSettings;
}

export interface AuthResultErr {
  ok: false;
  status: number;
  error: string;
}

export type AuthResult = AuthResultOk | AuthResultErr;

function makeToken(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(12).toString('hex')}`;
}

function makeJoinCode(seed?: string): string {
  if (seed) {
    const clean = seed
      .toUpperCase()
      .replace(/[^A-Z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 18);
    if (clean.length >= 4) return clean;
  }
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `GULF-${suffix}`;
}

function buildStudentState(displayName: string, gradeEn = 'Grade 11 · Applied Engineering Track'): StudioState {
  const base = createInitialStudioState();
  base.studentName = { en: displayName, ar: displayName };
  base.grade = {
    en: gradeEn,
    ar: 'الصف الحادي عشر · مسار الهندسة التطبيقية',
  };
  return base;
}

export class ClassroomDb {
  private readonly db: DatabaseSync;
  public readonly dbPath: string;
  private readonly teacherAccessCode: string;

  constructor(options?: { dbPath?: string; teacherAccessCode?: string; seedDemoCohort?: boolean }) {
    this.dbPath = options?.dbPath ?? ':memory:';
    this.teacherAccessCode = (
      options?.teacherAccessCode ??
      process.env.TEACHER_ACCESS_CODE ??
      DEFAULT_TEACHER_ACCESS_CODE
    ).trim();

    if (this.dbPath !== ':memory:') {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }

    this.db = new DatabaseSync(this.dbPath);
    if (this.dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.initSchema();
    if (options?.seedDemoCohort !== false) {
      this.ensureDefaultCohortAndSamples();
    }
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS cohorts (
        id TEXT PRIMARY KEY,
        join_code TEXT UNIQUE NOT NULL,
        name_en TEXT NOT NULL,
        name_ar TEXT NOT NULL,
        assigned_module TEXT NOT NULL DEFAULT 'lamp',
        assigned_project_id TEXT,
        strict_predict_gate INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        cohort_id TEXT NOT NULL REFERENCES cohorts(id) ON DELETE CASCADE,
        role TEXT NOT NULL CHECK(role IN ('student', 'teacher', 'guest')),
        display_name TEXT NOT NULL,
        magic_token TEXT UNIQUE NOT NULL,
        created_at TEXT NOT NULL,
        last_seen_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS studio_states (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        cohort_id TEXT NOT NULL REFERENCES cohorts(id) ON DELETE CASCADE,
        state_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_users_cohort ON users(cohort_id);
      CREATE INDEX IF NOT EXISTS idx_states_cohort ON studio_states(cohort_id);
    `);
  }

  private ensureDefaultCohortAndSamples(): void {
    const existing = this.db
      .prepare('SELECT id FROM cohorts WHERE join_code = ?')
      .get(DEFAULT_COHORT_CODE) as { id: string } | undefined;
    if (existing) return;

    const now = new Date().toISOString();
    const cohortId = 'cohort-oman-11a';
    this.db
      .prepare(
        `INSERT INTO cohorts (id, join_code, name_en, name_ar, assigned_module, assigned_project_id, strict_predict_gate, created_at)
         VALUES (?, ?, ?, ?, 'lamp', 'sig-flagship-irrigation', 0, ?)`,
      )
      .run(
        cohortId,
        DEFAULT_COHORT_CODE,
        'Grade 11 Physics & Robotics Lab · Muscat',
        'مختبر الفيزياء والروبوتات للصف 11 · مسقط',
        now,
      );

    // Default unauthenticated guest slot for backwards compatibility
    const guestState = createInitialStudioState();
    this.db
      .prepare(
        `INSERT INTO users (id, cohort_id, role, display_name, magic_token, created_at, last_seen_at)
         VALUES ('user-default-guest', ?, 'guest', 'Guest Lab Bench', 'guest-default-token', ?, ?)`,
      )
      .run(cohortId, now, now);
    this.db
      .prepare(
        `INSERT INTO studio_states (user_id, cohort_id, state_json, updated_at)
         VALUES ('user-default-guest', ?, ?, ?)`,
      )
      .run(cohortId, JSON.stringify(guestState), now);

    // Demo Student 1: Blocked at Predict gate (2 failed attempts) + 5V->3.3V safety alert
    let salim = buildStudentState('Salim Al-Harthy');
    salim.studentName = { en: 'Salim Al-Harthy', ar: 'سالم الحارثي' };
    const p1 = applyPredict(salim, { q1: 'b', q2: 'a', q3: 'c' }, { strictPredictGate: true });
    if (p1.ok) salim = p1.state;
    const p2 = applyPredict(salim, { q1: 'a', q2: 'a', q3: 'b' }, { strictPredictGate: true });
    if (p2.ok) salim = p2.state;
    const sa1 = applyRecordSafetyAlert(salim, {
      ruleTag: '3V3_ONLY',
      labModule: 'esp32_mqtt',
      summary: {
        en: 'Attempted 5V HC-SR04 ECHO direct connection to ESP32 GPIO without 1kΩ/2kΩ divider.',
        ar: 'محاولة توصيل ECHO بجهد 5V مباشرة إلى منفذ ESP32 بدون مقسم 1kΩ/2kΩ.',
      },
    });
    if (sa1.ok) salim = sa1.state;
    this.insertDemoUser('demo-salim', cohortId, 'student', 'Salim Al-Harthy', 'stu_demo_salim', salim, now);

    // Demo Student 2: In Modify stage, escalated to Tier 3 Mentor + ADC2 Wi-Fi alert
    let maryam = buildStudentState('Maryam Al-Lawati');
    maryam.studentName = { en: 'Maryam Al-Lawati', ar: 'مريم اللواتي' };
    const mp = applyPredict(maryam, { q1: 'a', q2: 'b', q3: 'a' });
    if (mp.ok) maryam = mp.state;
    const mr = applyStage(maryam, { stage: 'run' });
    if (mr.ok) maryam = mr.state;
    const mi = applyStage(maryam, { stage: 'investigate', complete: true });
    if (mi.ok) maryam = mi.state;
    maryam.mentorTier3Count = 2;
    const sa2 = applyRecordSafetyAlert(maryam, {
      ruleTag: 'ADC1_WIFI',
      labModule: 'esp32_mqtt',
      summary: {
        en: 'Wired analog sensor to ADC2 (GPIO4) while Wi-Fi radio was enabled.',
        ar: 'توصيل المجس التماثلي بمنفذ ADC2 (GPIO4) أثناء تفعيل Wi-Fi.',
      },
    });
    if (sa2.ok) maryam = sa2.state;
    this.insertDemoUser('demo-maryam', cohortId, 'student', 'Maryam Al-Lawati', 'stu_demo_maryam', maryam, now);

    // Demo Student 3: Completed PRIMM, submitted Lab Notebook, Verified on Real Silicon
    let khalid = buildStudentState('Khalid Al-Balushi');
    khalid.studentName = { en: 'Khalid Al-Balushi', ar: 'خالد البلوشي' };
    const kp = applyPredict(khalid, { q1: 'a', q2: 'b', q3: 'a' });
    if (kp.ok) khalid = kp.state;
    const kr = applyStage(khalid, { stage: 'run' });
    if (kr.ok) khalid = kr.state;
    const ki = applyStage(khalid, { stage: 'investigate', complete: true });
    if (ki.ok) khalid = ki.state;
    khalid.primm.modifyPassed = true;
    const kn = applyAddNotebook(khalid, {
      lessonId: 'L1-02',
      title: 'Muscat School Corridor Nightlight Calibration (MIN_PWM=40)',
      hypothesis:
        'Raising DARK_THRESHOLD to 620 and keeping MIN_PWM at 40 will maintain 16% corridor safety glow at Gulf dusk.',
      observations:
        'Night (5%): ADC=84, PWM=226, I_LED=12.1mA. Dusk (38%): ADC=390, PWM=119. Noon (90%): ADC=892, PWM=40 (MODE=NIGHTLIGHT).',
      reflection:
        'Next iteration should add hysteresis (+/-25 ADC) and migrate to ESP32 ADC1 GPIO34 with MQTT hallway alerts.',
      rubricScores: { circuit: 4, code: 4, testing: 4, reflection: 3 },
    });
    if (kn.ok) khalid = kn.state;
    const khw = applyVerifyHardwareSilicon(khalid, 'lamp');
    if (khw.ok) khalid = khw.state;
    this.insertDemoUser('demo-khalid', cohortId, 'student', 'Khalid Al-Balushi', 'stu_demo_khalid', khalid, now);
  }

  private insertDemoUser(
    id: string,
    cohortId: string,
    role: 'student' | 'teacher',
    displayName: string,
    token: string,
    state: StudioState,
    now: string,
  ): void {
    this.db
      .prepare(
        `INSERT OR IGNORE INTO users (id, cohort_id, role, display_name, magic_token, created_at, last_seen_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(id, cohortId, role, displayName, token, now, now);
    this.db
      .prepare(
        `INSERT OR IGNORE INTO studio_states (user_id, cohort_id, state_json, updated_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(id, cohortId, JSON.stringify(state), now);
  }

  public healthCheck(): { ok: boolean; dbPath: string; cohorts: number; users: number } {
    const cohortsRow = this.db.prepare('SELECT COUNT(*) as c FROM cohorts').get() as { c: number };
    const usersRow = this.db
      .prepare("SELECT COUNT(*) as c FROM users WHERE role != 'guest'")
      .get() as { c: number };
    return {
      ok: true,
      dbPath: this.dbPath,
      cohorts: Number(cohortsRow?.c ?? 0),
      users: Number(usersRow?.c ?? 0),
    };
  }

  private rowToCohort(row: Record<string, unknown>): CohortRecord {
    return {
      id: String(row.id),
      joinCode: String(row.join_code),
      name: { en: String(row.name_en), ar: String(row.name_ar) },
      settings: {
        assignedModule: String(row.assigned_module || 'lamp'),
        assignedProjectId: row.assigned_project_id ? String(row.assigned_project_id) : null,
        strictPredictGate: Boolean(row.strict_predict_gate),
      },
      createdAt: String(row.created_at),
    };
  }

  public getCohortByCode(joinCode: string): CohortRecord | null {
    const clean = joinCode.trim().toUpperCase();
    if (!clean) return null;
    const row = this.db
      .prepare('SELECT * FROM cohorts WHERE UPPER(join_code) = ?')
      .get(clean) as Record<string, unknown> | undefined;
    return row ? this.rowToCohort(row) : null;
  }

  public getCohortById(cohortId: string): CohortRecord | null {
    const row = this.db
      .prepare('SELECT * FROM cohorts WHERE id = ?')
      .get(cohortId) as Record<string, unknown> | undefined;
    return row ? this.rowToCohort(row) : null;
  }

  public listCohorts(): CohortRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM cohorts ORDER BY created_at DESC')
      .all() as Array<Record<string, unknown>>;
    return rows.map((r) => this.rowToCohort(r));
  }

  public joinStudent(params: { displayName?: unknown; joinCode?: unknown }): AuthResult {
    const displayName =
      typeof params.displayName === 'string' ? params.displayName.trim().slice(0, 64) : '';
    const joinCode =
      typeof params.joinCode === 'string' ? params.joinCode.trim().toUpperCase() : '';

    if (displayName.length < 2) {
      return { ok: false, status: 400, error: 'Please enter your name (at least 2 characters).' };
    }
    if (joinCode.length < 3) {
      return { ok: false, status: 400, error: 'Please enter a valid Class Join Code.' };
    }

    const cohort = this.getCohortByCode(joinCode);
    if (!cohort) {
      return { ok: false, status: 404, error: `Class join code "${joinCode}" not found.` };
    }

    const now = new Date().toISOString();
    // Re-join existing student with exact name inside the same cohort (lab PC friendly)
    const existing = this.db
      .prepare(
        `SELECT id, magic_token, display_name FROM users
         WHERE cohort_id = ? AND role = 'student' AND LOWER(display_name) = LOWER(?)`,
      )
      .get(cohort.id, displayName) as
      | { id: string; magic_token: string; display_name: string }
      | undefined;

    if (existing) {
      this.db.prepare('UPDATE users SET last_seen_at = ? WHERE id = ?').run(now, existing.id);
      const state = this.getUserState(existing.id);
      return {
        ok: true,
        session: {
          token: existing.magic_token,
          userId: existing.id,
          displayName: existing.display_name,
          role: 'student',
          cohortId: cohort.id,
          cohortCode: cohort.joinCode,
          cohortName: cohort.name,
        },
        state,
        cohortSettings: cohort.settings,
      };
    }

    const userId = `stu-${crypto.randomBytes(6).toString('hex')}`;
    const token = makeToken('stu');
    const state = buildStudentState(displayName);

    this.db
      .prepare(
        `INSERT INTO users (id, cohort_id, role, display_name, magic_token, created_at, last_seen_at)
         VALUES (?, ?, 'student', ?, ?, ?, ?)`,
      )
      .run(userId, cohort.id, displayName, token, now, now);
    this.db
      .prepare(
        `INSERT INTO studio_states (user_id, cohort_id, state_json, updated_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(userId, cohort.id, JSON.stringify(state), now);

    return {
      ok: true,
      session: {
        token,
        userId,
        displayName,
        role: 'student',
        cohortId: cohort.id,
        cohortCode: cohort.joinCode,
        cohortName: cohort.name,
      },
      state,
      cohortSettings: cohort.settings,
    };
  }

  public loginWithMagicToken(rawToken: unknown): AuthResult {
    const token = typeof rawToken === 'string' ? rawToken.trim() : '';
    if (token.length < 8) {
      return { ok: false, status: 400, error: 'Invalid magic token.' };
    }
    const session = this.getSession(token);
    if (!session) {
      return { ok: false, status: 401, error: 'Magic token not recognized.' };
    }
    const state = this.getUserState(session.userId);
    const { cohortSettings, ...authSession } = session;
    return { ok: true, session: authSession, state, cohortSettings };
  }

  public loginTeacher(params: {
    displayName?: unknown;
    accessCode?: unknown;
    joinCode?: unknown;
    createCohort?: unknown;
    cohortNameEn?: unknown;
    cohortNameAr?: unknown;
  }): AuthResult {
    const displayName =
      typeof params.displayName === 'string' && params.displayName.trim().length >= 2
        ? params.displayName.trim().slice(0, 64)
        : 'Eng. Osama Al-Sharif';
    const accessCode = typeof params.accessCode === 'string' ? params.accessCode.trim() : '';
    if (accessCode !== this.teacherAccessCode) {
      return {
        ok: false,
        status: 403,
        error: 'Invalid Teacher / Supervisor access code.',
      };
    }

    const now = new Date().toISOString();
    let cohort: CohortRecord | null = null;

    if (params.createCohort === true) {
      const nameEn =
        typeof params.cohortNameEn === 'string' && params.cohortNameEn.trim().length >= 3
          ? params.cohortNameEn.trim().slice(0, 96)
          : 'GCC STEM Lab Section';
      const nameAr =
        typeof params.cohortNameAr === 'string' && params.cohortNameAr.trim().length >= 3
          ? params.cohortNameAr.trim().slice(0, 96)
          : nameEn;
      const requestedCode =
        typeof params.joinCode === 'string' && params.joinCode.trim().length >= 4
          ? makeJoinCode(params.joinCode)
          : makeJoinCode();
      if (this.getCohortByCode(requestedCode)) {
        return {
          ok: false,
          status: 409,
          error: `Class join code "${requestedCode}" already exists.`,
        };
      }
      const cohortId = `cohort-${crypto.randomBytes(5).toString('hex')}`;
      this.db
        .prepare(
          `INSERT INTO cohorts (id, join_code, name_en, name_ar, assigned_module, assigned_project_id, strict_predict_gate, created_at)
           VALUES (?, ?, ?, ?, 'lamp', 'sig-flagship-irrigation', 0, ?)`,
        )
        .run(cohortId, requestedCode, nameEn, nameAr, now);
      cohort = this.getCohortById(cohortId);
    } else {
      const code =
        typeof params.joinCode === 'string' && params.joinCode.trim().length >= 3
          ? params.joinCode.trim().toUpperCase()
          : DEFAULT_COHORT_CODE;
      cohort = this.getCohortByCode(code);
      if (!cohort) {
        return { ok: false, status: 404, error: `Cohort "${code}" not found.` };
      }
    }

    if (!cohort) {
      return { ok: false, status: 500, error: 'Unable to load cohort.' };
    }

    const existing = this.db
      .prepare(
        `SELECT id, magic_token, display_name FROM users
         WHERE cohort_id = ? AND role = 'teacher' AND LOWER(display_name) = LOWER(?)`,
      )
      .get(cohort.id, displayName) as
      | { id: string; magic_token: string; display_name: string }
      | undefined;

    if (existing) {
      this.db.prepare('UPDATE users SET last_seen_at = ? WHERE id = ?').run(now, existing.id);
      const state = this.getUserState(existing.id);
      return {
        ok: true,
        session: {
          token: existing.magic_token,
          userId: existing.id,
          displayName: existing.display_name,
          role: 'teacher',
          cohortId: cohort.id,
          cohortCode: cohort.joinCode,
          cohortName: cohort.name,
        },
        state,
        cohortSettings: cohort.settings,
      };
    }

    const userId = `tch-${crypto.randomBytes(6).toString('hex')}`;
    const token = makeToken('tch');
    const state = buildStudentState(displayName, 'STEM Lab Supervisor · Teacher View');

    this.db
      .prepare(
        `INSERT INTO users (id, cohort_id, role, display_name, magic_token, created_at, last_seen_at)
         VALUES (?, ?, 'teacher', ?, ?, ?, ?)`,
      )
      .run(userId, cohort.id, displayName, token, now, now);
    this.db
      .prepare(
        `INSERT INTO studio_states (user_id, cohort_id, state_json, updated_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(userId, cohort.id, JSON.stringify(state), now);

    return {
      ok: true,
      session: {
        token,
        userId,
        displayName,
        role: 'teacher',
        cohortId: cohort.id,
        cohortCode: cohort.joinCode,
        cohortName: cohort.name,
      },
      state,
      cohortSettings: cohort.settings,
    };
  }

  public getSession(token: string | undefined | null): (AuthSession & { cohortSettings: CohortSettings }) | null {
    if (!token || token.length < 8) return null;
    const row = this.db
      .prepare(
        `SELECT u.id as user_id, u.display_name, u.role, u.magic_token, u.cohort_id,
                c.join_code, c.name_en, c.name_ar, c.assigned_module, c.assigned_project_id, c.strict_predict_gate
         FROM users u
         JOIN cohorts c ON c.id = u.cohort_id
         WHERE u.magic_token = ? AND u.role IN ('student', 'teacher')`,
      )
      .get(token.trim()) as Record<string, unknown> | undefined;
    if (!row) return null;

    this.db
      .prepare('UPDATE users SET last_seen_at = ? WHERE id = ?')
      .run(new Date().toISOString(), String(row.user_id));

    return {
      token: String(row.magic_token),
      userId: String(row.user_id),
      displayName: String(row.display_name),
      role: row.role === 'teacher' ? 'teacher' : 'student',
      cohortId: String(row.cohort_id),
      cohortCode: String(row.join_code),
      cohortName: { en: String(row.name_en), ar: String(row.name_ar) },
      cohortSettings: {
        assignedModule: String(row.assigned_module || 'lamp'),
        assignedProjectId: row.assigned_project_id ? String(row.assigned_project_id) : null,
        strictPredictGate: Boolean(row.strict_predict_gate),
      },
    };
  }

  public getUserState(userId: string): StudioState {
    const row = this.db
      .prepare('SELECT state_json FROM studio_states WHERE user_id = ?')
      .get(userId) as { state_json: string } | undefined;
    if (row) {
      try {
        const parsed = normaliseState(JSON.parse(row.state_json));
        if (parsed) return parsed;
      } catch {
        // fall through to seed
      }
    }
    return createInitialStudioState();
  }

  public saveUserState(userId: string, cohortId: string, state: StudioState): void {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO studio_states (user_id, cohort_id, state_json, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`,
      )
      .run(userId, cohortId, JSON.stringify(state), now);
    this.db.prepare('UPDATE users SET last_seen_at = ? WHERE id = ?').run(now, userId);
  }

  public getDefaultGuestContext(): { userId: string; cohortId: string; state: StudioState } {
    this.ensureDefaultCohortAndSamples();
    return {
      userId: 'user-default-guest',
      cohortId: 'cohort-oman-11a',
      state: this.getUserState('user-default-guest'),
    };
  }

  public getCohortDashboard(cohortId: string): {
    cohort: CohortRecord;
    students: CohortStudentSummary[];
  } | null {
    const cohort = this.getCohortById(cohortId);
    if (!cohort) return null;

    const rows = this.db
      .prepare(
        `SELECT u.id, u.display_name, u.role, u.last_seen_at, s.state_json, s.updated_at
         FROM users u
         JOIN studio_states s ON s.user_id = u.id
         WHERE u.cohort_id = ? AND u.role = 'student'
         ORDER BY s.updated_at DESC`,
      )
      .all(cohortId) as Array<Record<string, unknown>>;

    const students: CohortStudentSummary[] = rows.map((row) => {
      let parsed: StudioState | null = null;
      try {
        parsed = normaliseState(JSON.parse(String(row.state_json)));
      } catch {
        parsed = null;
      }
      const st = parsed ?? createInitialStudioState();
      const xp = computeXp(st);
      const avgCtMastery = Math.round(
        st.ctSkills.reduce((sum, sk) => sum + sk.mastery, 0) / Math.max(st.ctSkills.length, 1),
      );
      const predictAttempts = st.primm.predictAttempts ?? (st.primm.predictSubmitted ? 1 : 0);
      const predictFailedAttempts = st.primm.predictFailedAttempts ?? 0;

      return {
        userId: String(row.id),
        displayName: String(row.display_name),
        role: 'student',
        lastSeenAt: String(row.last_seen_at),
        updatedAt: String(row.updated_at),
        currentStage: getCurrentPrimmStage(st),
        predictSubmitted: st.primm.predictSubmitted,
        predictScore: st.primm.predictScore,
        predictAttempts,
        predictFailedAttempts,
        stuckAtPredict: !st.primm.predictSubmitted && predictFailedAttempts >= 2,
        xp: xp.xp,
        avgCtMastery,
        safetyAlerts: st.safetyAlerts ?? [],
        mentorTier3Count: st.mentorTier3Count ?? 0,
        verifiedHardwareModules: st.verifiedHardwareModules ?? [],
        notebooks: st.notebooks ?? [],
      };
    });

    return { cohort, students };
  }

  public updateCohortSettings(
    cohortId: string,
    patch: Partial<CohortSettings>,
  ): CohortSettings | null {
    const cohort = this.getCohortById(cohortId);
    if (!cohort) return null;

    const next: CohortSettings = {
      assignedModule:
        typeof patch.assignedModule === 'string' && patch.assignedModule.trim()
          ? patch.assignedModule.trim().slice(0, 32)
          : cohort.settings.assignedModule,
      assignedProjectId:
        patch.assignedProjectId === null
          ? null
          : typeof patch.assignedProjectId === 'string' && patch.assignedProjectId.trim()
          ? patch.assignedProjectId.trim().slice(0, 64)
          : cohort.settings.assignedProjectId,
      strictPredictGate:
        typeof patch.strictPredictGate === 'boolean'
          ? patch.strictPredictGate
          : cohort.settings.strictPredictGate,
    };

    this.db
      .prepare(
        `UPDATE cohorts
         SET assigned_module = ?, assigned_project_id = ?, strict_predict_gate = ?
         WHERE id = ?`,
      )
      .run(
        next.assignedModule,
        next.assignedProjectId,
        next.strictPredictGate ? 1 : 0,
        cohortId,
      );

    return next;
  }

  public reviewStudentNotebook(
    cohortId: string,
    studentUserId: string,
    notebookId: string,
    payload: {
      teacherName: string;
      feedbackEn?: unknown;
      feedbackAr?: unknown;
      confirmedScores?: unknown;
    },
  ) {
    const student = this.db
      .prepare("SELECT id FROM users WHERE id = ? AND cohort_id = ? AND role = 'student'")
      .get(studentUserId, cohortId) as { id: string } | undefined;
    if (!student) {
      return { ok: false as const, status: 404, error: 'Student not found in your cohort.' };
    }
    const prev = this.getUserState(studentUserId);
    const result = applyTeacherReviewNotebook(prev, notebookId, payload);
    if (!result.ok) return result;
    this.saveUserState(studentUserId, cohortId, result.state);
    return result;
  }

  public resetStudent(
    cohortId: string,
    studentUserId: string,
  ):
    | { ok: true; state: StudioState; displayName: string }
    | { ok: false; status: number; error: string } {
    if (!studentUserId || studentUserId.length > 80) {
      return { ok: false, status: 400, error: 'Invalid student id.' };
    }
    const student = this.db
      .prepare("SELECT id, display_name FROM users WHERE id = ? AND cohort_id = ? AND role = 'student'")
      .get(studentUserId, cohortId) as { id: string; display_name: string } | undefined;
    if (!student) {
      return { ok: false, status: 404, error: 'Student not found in your cohort.' };
    }
    const fresh = createInitialStudioState();
    fresh.studentName = { en: student.display_name, ar: student.display_name };
    this.saveUserState(student.id, cohortId, fresh);
    return { ok: true, state: fresh, displayName: student.display_name };
  }

  public close(): void {
    this.db.close();
  }
}

export function resolveDbPath(baseDir: string): string {
  if (process.env.DB_PATH?.trim()) {
    return path.resolve(process.env.DB_PATH.trim());
  }
  const dataDir = process.env.DATA_DIR?.trim()
    ? path.resolve(process.env.DATA_DIR.trim())
    : path.resolve(baseDir, '.data');
  return path.resolve(dataDir, 'arab-gulf-stem-lab.sqlite');
}
