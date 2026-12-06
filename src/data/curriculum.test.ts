import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENCYCLOPEDIA_RULES,
  FLAGSHIP_PROJECT,
  GULF_PROJECTS,
  LAB_ENCYCLOPEDIA,
  OWASP_IOT_CHECKLIST,
  SIGNATURE_PROJECTS,
  REFERENCE_COMPONENTS,
  TROUBLESHOOTING_MATRIX,
} from './curriculum';

test('Gulf PBL Project Studio includes 14 core + 7 Signature Series bilingual projects', () => {
  assert.equal(GULF_PROJECTS.length, 21);
  assert.equal(GULF_PROJECTS.filter((p) => p.level === 1).length, 3);
  assert.equal(GULF_PROJECTS.filter((p) => p.level === 2).length, 3);
  assert.equal(GULF_PROJECTS.filter((p) => p.level === 3).length, 3);
  assert.equal(GULF_PROJECTS.filter((p) => p.level === 4).length, 12);
  assert.equal(new Set(GULF_PROJECTS.map((p) => p.id)).size, GULF_PROJECTS.length, 'duplicate project ids');

  for (const project of GULF_PROJECTS) {
    assert.ok(project.gulfProblem.en.length > 20 && project.gulfProblem.ar.length > 20, `${project.id} missing bilingual gulfProblem`);
    assert.ok(project.bom.length >= 4, `${project.id} missing BOM`);
    assert.ok(project.wiringTable.length >= 2, `${project.id} missing wiringTable`);
    assert.ok(project.starterCode.includes('setup()') && project.starterCode.includes('loop()'), `${project.id} missing C++ sketch`);
    assert.ok(project.realityChecks.length >= 3, `${project.id} missing realityChecks`);
    assert.equal(project.rubric.length, 4, `${project.id} must have 4-level rubric`);
  }
});

test('Component & Safety Encyclopedia covers all 12 required hardware parts', () => {
  assert.equal(REFERENCE_COMPONENTS.length, 12);
  const ids = new Set(REFERENCE_COMPONENTS.map((c) => c.id));
  for (const required of [
    'comp-uno',
    'comp-esp32',
    'comp-led',
    'comp-resistor',
    'comp-ldr',
    'comp-hcsr04',
    'comp-pir',
    'comp-dht22',
    'comp-soil',
    'comp-servo',
    'comp-l298n',
    'comp-oled',
  ]) {
    assert.ok(ids.has(required), `Missing encyclopedia component: ${required}`);
  }
});

test('Troubleshooting matrix covers ESP32 strapping pins, brownout, ADC2 Wi-Fi, and DHT22 NaN', () => {
  const tokens = TROUBLESHOOTING_MATRIX.map((r) => `${r.id} ${r.pinOrToken} ${r.symptom.en}`.toLowerCase()).join('\n');
  assert.ok(tokens.includes('strapping') || tokens.includes('gpio0'));
  assert.ok(tokens.includes('brownout'));
  assert.ok(tokens.includes('adc2'));
  assert.ok(tokens.includes('nan'));
});

test('OWASP IoT Security Checklist contains 8 bilingual pre-deployment controls', () => {
  assert.equal(OWASP_IOT_CHECKLIST.length, 8);
  for (const item of OWASP_IOT_CHECKLIST) {
    assert.ok(item.owaspRef.startsWith('OWASP'));
    assert.ok(item.title.en.length > 10 && item.title.ar.length > 10);
  }
});

test('Signature Series: flagship irrigation + 6 Gulf PBL projects for Grades 10–12', () => {
  assert.equal(SIGNATURE_PROJECTS.length, 7);
  assert.equal(FLAGSHIP_PROJECT.id, 'sig-flagship-irrigation');
  assert.equal(FLAGSHIP_PROJECT.fullModuleId, 'flagship-irrigation');
  assert.ok(FLAGSHIP_PROJECT.award?.en.includes('2nd Place'));
  assert.ok(FLAGSHIP_PROJECT.companionCode?.code.includes('import serial'));
  assert.ok(FLAGSHIP_PROJECT.starterCode.includes('RELAY_ACTIVE_LOW'));
  for (const p of SIGNATURE_PROJECTS) {
    assert.ok(p.signature, `${p.id} not flagged as signature`);
    assert.equal(p.gradeBand, 'Grades 10–12');
    assert.ok(p.physicsFocus?.formula, `${p.id} missing physics focus`);
    assert.ok(p.title.ar.length > 5 && p.summary.ar.length > 20, `${p.id} missing Arabic`);
  }
  const tank = SIGNATURE_PROJECTS.find((p) => p.id === 'sig-tank-wadi-gauge');
  assert.ok(tank?.wiringTable.some((r) => r.note.en.includes('2k')), 'tank gauge must document the 1kΩ/2kΩ divider');
});

test('Lab & Component Safety Encyclopedia has the 9 required interactive cards', () => {
  const ids = LAB_ENCYCLOPEDIA.map((c) => c.id);
  for (const required of [
    'enc-uno', 'enc-esp32', 'enc-hcsr04', 'enc-dht22', 'enc-soil-cap',
    'enc-sg90', 'enc-l298n', 'enc-relay', 'enc-lab-safety',
  ]) {
    assert.ok(ids.includes(required), `Missing encyclopedia card: ${required}`);
  }
  const projectIds = new Set(SIGNATURE_PROJECTS.map((p) => p.id));
  for (const card of LAB_ENCYCLOPEDIA) {
    assert.ok(card.physics.explanation.en.length > 40 && card.physics.explanation.ar.length > 30, `${card.id} physics`);
    assert.ok(card.protection.length >= 2, `${card.id} protection rules`);
    assert.ok(card.safetyChecklist.length >= 3, `${card.id} checklist`);
    for (const tag of card.ruleTags) assert.ok(ENCYCLOPEDIA_RULES[tag], `${card.id} unknown tag ${tag}`);
    for (const pid of card.usedInProjectIds) assert.ok(projectIds.has(pid), `${card.id} links unknown project ${pid}`);
  }
  const esp = LAB_ENCYCLOPEDIA.find((c) => c.id === 'enc-esp32');
  assert.ok(esp?.ruleTags.includes('ADC1_WIFI') && esp.ruleTags.includes('3V3_ONLY'));
});
