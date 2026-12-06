/**
 * Arab Gulf STEM Lab — exportable Digital Engineering Notebook (spec §3.5).
 * Markdown for portfolios/GitHub; a print-ready HTML page for "Save as PDF"
 * at school science fairs.
 */
import type { Language, StudioState } from '../types';
import { computeXp } from './xp';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const L = {
  title: { en: 'Digital Engineering Notebook', ar: 'دفتر الهندسة الرقمي' },
  hypothesis: { en: 'Hypothesis', ar: 'الفرضية' },
  observations: { en: 'Observations & measurements', ar: 'الملاحظات والقياسات' },
  reflection: { en: 'Reflection', ar: 'التأمل' },
  rubric: { en: 'Rubric', ar: 'سلم التقييم' },
  skills: { en: 'Computational thinking skills', ar: 'مهارات التفكير الحاسوبي' },
  badges: { en: 'Badges earned', ar: 'الشارات المكتسبة' },
};

export function buildNotebookMarkdown(state: StudioState, lang: Language): string {
  const xp = computeXp(state);
  const out: string[] = [];
  out.push(`# ${L.title[lang]} — Arab Gulf STEM Lab`);
  out.push('');
  out.push(`**${state.studentName[lang]}** · ${state.grade[lang]} · ${xp.xp} XP (${xp.current.title[lang]})`);
  out.push('');
  out.push(`## ${L.skills[lang]}`);
  for (const s of state.ctSkills) out.push(`- ${s.name[lang]}: ${s.mastery}%`);
  out.push('');
  const earned = state.badges.filter((b) => b.earned);
  if (earned.length) {
    out.push(`## ${L.badges[lang]}`);
    for (const b of earned) out.push(`- ${b.title[lang]}${b.earnedAt ? ` (${b.earnedAt})` : ''}`);
    out.push('');
  }
  for (const nb of state.notebooks) {
    out.push(`## ${nb.title}`);
    out.push(`_${nb.lessonId} · ${nb.createdAt.slice(0, 10)} · ${nb.totalScore}/${nb.maxScore}_`);
    out.push('');
    out.push(`### ${L.hypothesis[lang]}`, nb.hypothesis, '');
    out.push(`### ${L.observations[lang]}`, nb.observations, '');
    out.push(`### ${L.reflection[lang]}`, nb.reflection, '');
    out.push(`### ${L.rubric[lang]}`);
    for (const [k, v] of Object.entries(nb.rubricScores)) out.push(`- ${k}: ${v}/4`);
    out.push('');
  }
  return out.join('\n');
}

export function buildNotebookHtml(state: StudioState, lang: Language): string {
  const xp = computeXp(state);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const entries = state.notebooks
    .map(
      (nb) => `<article>
  <h2>${esc(nb.title)}</h2>
  <p class="meta"><bdi>${esc(nb.lessonId)}</bdi> · <bdi>${nb.createdAt.slice(0, 10)}</bdi> · <bdi>${nb.totalScore}/${nb.maxScore}</bdi></p>
  <h3>${L.hypothesis[lang]}</h3><p>${esc(nb.hypothesis)}</p>
  <h3>${L.observations[lang]}</h3><p>${esc(nb.observations)}</p>
  <h3>${L.reflection[lang]}</h3><p>${esc(nb.reflection)}</p>
  <h3>${L.rubric[lang]}</h3><ul>${Object.entries(nb.rubricScores)
    .map(([k, v]) => `<li><bdi>${esc(k)}</bdi>: <bdi>${v}/4</bdi></li>`)
    .join('')}</ul>
</article>`,
    )
    .join('\n');
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<title>${L.title[lang]} — ${esc(state.studentName[lang])}</title>
<style>
body{font-family:"IBM Plex Sans","IBM Plex Sans Arabic",Cairo,system-ui,sans-serif;color:#0d1528;max-width:760px;margin:32px auto;padding:0 24px;line-height:1.6}
header{border-bottom:3px solid #f2b33d;padding-bottom:12px;margin-bottom:24px}
h1{margin:0;font-size:26px} h2{color:#0a5a82;margin:28px 0 4px;font-size:20px} h3{font-size:14px;margin:14px 0 2px;color:#46536f}
.meta{color:#66728c;font-size:13px;margin:0} article{break-inside:avoid;border-top:1px solid #dde2eb;padding-top:8px}
@media print{body{margin:0}}
</style></head><body>
<header><h1>${L.title[lang]}</h1><p class="meta">Arab Gulf STEM Lab · ${esc(state.studentName[lang])} · ${esc(state.grade[lang])} · <bdi>${xp.xp} XP</bdi> (${xp.current.title[lang]})</p></header>
${entries || '<p>—</p>'}
<script>window.onload=()=>window.print()</script>
</body></html>`;
}
