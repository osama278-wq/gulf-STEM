import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GULF_PROJECTS,
  OWASP_IOT_CHECKLIST,
  REFERENCE_COMPONENTS,
  TROUBLESHOOTING_MATRIX,
} from './curriculum';

test('Gulf PBL Project Studio includes all 14 bilingual projects across Levels 1-4', () => {
  assert.equal(GULF_PROJECTS.length, 14);
  assert.equal(GULF_PROJECTS.filter((p) => p.level === 1).length, 3);
  assert.equal(GULF_PROJECTS.filter((p) => p.level === 2).length, 3);
  assert.equal(GULF_PROJECTS.filter((p) => p.level === 3).length, 3);
  assert.equal(GULF_PROJECTS.filter((p) => p.level === 4).length, 5);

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
