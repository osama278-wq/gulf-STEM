import test from 'node:test';
import assert from 'node:assert/strict';
import { ACADEMY_TRACKS } from './academyData.ts';
import { GULF_PROJECTS } from './curriculum.ts';
import {
  GCC_STANDARD_FRAMEWORKS,
  getModuleGccStandards,
  getProjectGccStandards,
} from './gccStandards.ts';

test('All 13 syllabus modules across 4 tracks have valid bilingual GCC curriculum standards tags', () => {
  const allModules = ACADEMY_TRACKS.flatMap((tr) => tr.modules);
  assert.equal(allModules.length, 13);

  for (const mod of allModules) {
    const tags = getModuleGccStandards(mod.id);
    assert.ok(tags.length >= 2, `${mod.id} must have at least 2 GCC standard tags`);
    for (const tag of tags) {
      assert.ok(GCC_STANDARD_FRAMEWORKS[tag.framework], `unknown framework ${tag.framework}`);
      assert.ok(tag.label.en.length > 5 && tag.label.ar.length > 5);
    }
  }
});

test('All 21 Gulf PBL blueprints map to GCC Ministry & Arab Embedded Competition standards', () => {
  assert.equal(GULF_PROJECTS.length, 21);
  for (const proj of GULF_PROJECTS) {
    const tags = getProjectGccStandards(proj);
    assert.ok(tags.length >= 3, `${proj.id} must map to at least 3 GCC standards`);
    for (const tag of tags) {
      assert.ok(GCC_STANDARD_FRAMEWORKS[tag.framework]);
      assert.ok(tag.code.length >= 5);
    }
  }
});
