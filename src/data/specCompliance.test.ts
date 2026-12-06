/**
 * Spec compliance — "EdTech Product Architecture & Pedagogical Specification".
 * Each test maps to a numbered section of the specification document.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ACADEMY_TRACKS,
  MENTOR_CAREER_TIMELINE,
  MENTOR_CERTIFICATIONS,
  MENTOR_PROFILE,
  OSAMA_PHYSICS_TIPS,
  OSAMA_YOUTUBE_LESSONS,
} from './academyData';
import { DIAGNOSTIC_QUESTIONS } from '../lib/diagnosticQuiz';
import { createInitialStudioState } from './seedState';
import { GULF_PROJECTS, LAB_ENCYCLOPEDIA, OWASP_IOT_CHECKLIST, TROUBLESHOOTING_MATRIX, GLOSSARY_ENTRIES } from './curriculum';
import { UI_STRINGS } from '../lib/i18n';

const root = new URL('../../', import.meta.url);
const read = (rel: string) => readFileSync(new URL(rel, root), 'utf8');
const json = (v: unknown) => JSON.stringify(v);

test('Brand: product is named "Arab Gulf STEM Lab" in EN/AR, HTML and metadata', () => {
  assert.equal(UI_STRINGS.brand.en, 'Arab Gulf STEM Lab');
  assert.equal(MENTOR_PROFILE.academyName.en, 'Arab Gulf STEM Lab');
  assert.ok(UI_STRINGS.brand.ar.includes('خليج العربي'));
  assert.ok(read('index.html').includes('<title>Arab Gulf STEM Lab'));
  assert.ok(read('metadata.json').includes('Arab Gulf STEM Lab'));
  const src = ['src/App.tsx', 'src/components/HomeMentorView.tsx', 'src/lib/i18n.ts', 'server.ts'].map(read).join('\n');
  assert.ok(!/Gulf STEM Studio|Osama Al-Sharif STEM Academy/.test(src), 'old brand names remain');
});

test('§2 Educator credentials: degrees, years, schools, certifications, award wording', () => {
  const t = json(MENTOR_CAREER_TIMELINE) + json(MENTOR_PROFILE);
  for (const s of ['Zarqa Private University', '2001', 'Al al-Bayt University', '2012', 'Tajheez Private School', 'Omariya Schools']) {
    assert.ok(t.includes(s), `missing ${s}`);
  }
  const certs = json(MENTOR_CERTIFICATIONS);
  for (const s of ['Engineering for Youth & Practical Electronics', 'Artificial Intelligence in Schools', 'Intel Teach Essentials', 'ICT in Education', 'Aramco Incubator', 'University of Limerick', 'British Council']) {
    assert.ok(certs.includes(s), `missing certification ${s}`);
  }
  assert.ok(/supervis/i.test(json(MENTOR_CAREER_TIMELINE[0])), 'award must state the team was supervised');
});

test('§3.1 Mentor hub: 5-question diagnostic and YouTube lesson index', () => {
  assert.equal(DIAGNOSTIC_QUESTIONS.length, 5);
  assert.ok(OSAMA_YOUTUBE_LESSONS.length >= 3);
  assert.equal(MENTOR_PROFILE.youtubeChannelName, 'Osama El Sharief');
});

test('§3.2 Four-track roadmap with 12 computational-thinking skills', () => {
  assert.equal(ACADEMY_TRACKS.length, 4);
  assert.equal(createInitialStudioState().ctSkills.length, 12);
  assert.ok(read('src/lib/xp.ts').includes('XP_MILESTONES'));
});

test('§3.3 PRIMM workbench uses a 35% / 65% split pane', () => {
  assert.ok(read('src/components/InteractiveLabView.tsx').includes('minmax(320px,35%)'));
});

test('§3.5 Encyclopedia, glossary, troubleshooter, OWASP, exportable notebook', () => {
  assert.ok(LAB_ENCYCLOPEDIA.length >= 9);
  assert.ok(GLOSSARY_ENTRIES.length > 0);
  assert.ok(TROUBLESHOOTING_MATRIX.length > 0);
  assert.equal(OWASP_IOT_CHECKLIST.length, 8);
  assert.ok(read('src/components/PortfolioView.tsx').includes('buildNotebookMarkdown'));
});

test('§4 Load Reduction tip uses the Omani falaj analogy for voltage and current', () => {
  const tips = json(OSAMA_PHYSICS_TIPS);
  assert.ok(/falaj/i.test(tips) && /pressure/i.test(tips) && /flow/i.test(tips));
});

test('§5 Track topics: Track 2 speed of sound, Track 3 MQTT/App Inventor, Track 4 Deep Sleep/CoSpaces/TinyML', () => {
  const [t1, t2, t3, t4] = ACADEMY_TRACKS.map(json);
  assert.ok(/millis/.test(t1) && /Ohm/.test(t1));
  assert.ok(/pyserial/i.test(t2) && /ROS/.test(t2));
  assert.ok(/MQTT/.test(t3) && /App Inventor/.test(t3));
  assert.ok(/Deep Sleep/.test(t4) && /CoSpaces/.test(t4) && /TinyML/.test(t4) && /OpenCV/.test(t4));
});

test('§6 PBL suite matches documented facts', () => {
  const byId = (id: string) => GULF_PROJECTS.find((p) => p.id === id)!;
  const flag = json(byId('sig-flagship-irrigation'));
  assert.ok(/Falaj/.test(flag) && /GPIO34/.test(flag) && /pyserial/.test(flag) && /DHT22/.test(flag));
  assert.ok(json(byId('sig-solar-wiper-tracker')).includes('15–30%'));
  assert.ok(json(byId('proj-l4-solar-wiper')).includes('15–30%'));
  const hvac = json(byId('sig-hvac-occupancy'));
  assert.ok(/60–70%/.test(hvac) && /door reed/i.test(hvac) && /120000UL/.test(hvac) && /OLED/.test(hvac));
  const wadi = json(byId('sig-tank-wadi-gauge'));
  assert.ok(/esp_deep_sleep_start/.test(wadi) && /1kΩ\/2kΩ/.test(wadi) && /cm\/min/.test(wadi) && /SIREN/.test(wadi));
  const rover = json(byId('sig-dual-mcu-rover'));
  assert.ok(/Serial2/.test(rover) && /DEADMAN_MS/.test(rover) && /1kΩ\/2kΩ/.test(rover));
});

test('§7 "Ask Eng. Osama" mentor, error translator, WebSerial + .ino/.py downloads', () => {
  assert.ok(read('src/server/mentorService.ts').includes('Ask Eng. Osama'));
  assert.ok(read('src/components/AiMentorDrawer.tsx').includes('ErrorTranslatorPanel'));
  assert.ok(read('src/components/HardwareBridgePanel.tsx').includes('NavigatorWithSerial).serial'));
  const projects = read('src/components/GulfProjectsView.tsx');
  assert.ok(projects.includes("'py'") && projects.includes('.ino'));
});

test('§8 Bilingual UX + deploy: RTL switch, Cairo/IBM Plex Arabic, bdi, PORT env, guest fallback', () => {
  assert.ok(read('src/App.tsx').includes("lang === 'ar' ? 'rtl' : 'ltr'"));
  const html = read('index.html');
  assert.ok(html.includes('Cairo') && html.includes('IBM+Plex+Sans+Arabic'));
  assert.ok(read('src/components/BidiText.tsx').includes('bdi'));
  assert.ok(read('server.ts').includes('process.env.PORT'));
  assert.ok(read('src/lib/studioClient.ts').includes('localStorage'));
  assert.ok(read('Dockerfile').includes('8080'));
});
