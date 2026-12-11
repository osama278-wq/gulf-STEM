import type { BilingualText, CohortStudentSummary, Language } from '../types';

function csvCell(val: string | number | boolean): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Builds an Excel-compatible UTF-8 (with BOM) CSV cohort gradebook export.
 */
export function buildCohortGradebookCsv(
  cohortCode: string,
  cohortNameEn: string,
  students: CohortStudentSummary[],
): string {
  const header = [
    'Cohort Code',
    'Cohort Name',
    'Student Name',
    'PRIMM Stage',
    'Predict Score (/3)',
    'Predict Failed Attempts',
    'Stuck at Predict',
    'Safety Alerts',
    'Mentor Tier 3 Escalations',
    'Verified Hardware Modules',
    'XP',
    'Avg CT Mastery (%)',
    'Notebooks Submitted',
    'Latest Self Rubric (/16)',
    'Teacher Confirmed Rubric (/16)',
    'Teacher Feedback',
  ];

  const rows = students.map((st) => {
    const latestNb = st.notebooks[0];
    const selfScore = latestNb ? `${latestNb.totalScore}/${latestNb.maxScore}` : '—';
    const confirmedScore = latestNb?.teacherReview
      ? `${latestNb.teacherReview.confirmedTotal}/${latestNb.maxScore}`
      : 'Pending';
    const feedback = latestNb?.teacherReview?.feedbackEn ?? '';
    return [
      cohortCode,
      cohortNameEn,
      st.displayName,
      st.currentStage.toUpperCase(),
      st.predictScore,
      st.predictFailedAttempts,
      st.stuckAtPredict ? 'YES' : 'NO',
      st.safetyAlerts.length,
      st.mentorTier3Count,
      st.verifiedHardwareModules.join('; ') || 'None',
      st.xp,
      st.avgCtMastery,
      st.notebooks.length,
      selfScore,
      confirmedScore,
      feedback,
    ]
      .map(csvCell)
      .join(',');
  });

  return `\uFEFF${header.map(csvCell).join(',')}\n${rows.join('\n')}\n`;
}

/**
 * Builds a bilingual RTL/LTR printable HTML report for "Save as PDF".
 */
export function buildCohortGradebookHtml(
  cohortCode: string,
  cohortName: BilingualText,
  students: CohortStudentSummary[],
  lang: Language,
): string {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const title =
    lang === 'ar'
      ? `سجل درجات وتقدم الشعبة — ${cohortName.ar}`
      : `Cohort Lab Gradebook & Safety Report — ${cohortName.en}`;

  const rowsHtml = students
    .map((st) => {
      const latest = st.notebooks[0];
      const selfStr = latest ? `${latest.totalScore}/${latest.maxScore}` : '—';
      const confirmedStr = latest?.teacherReview
        ? `${latest.teacherReview.confirmedTotal}/${latest.maxScore}`
        : lang === 'ar'
        ? 'بانتظار المراجعة'
        : 'Pending';
      return `<tr>
        <td><strong>${escHtml(st.displayName)}</strong></td>
        <td><bdi>${escHtml(st.currentStage.toUpperCase())}</bdi></td>
        <td><bdi>${st.predictScore}/3${st.stuckAtPredict ? ' ⚠' : ''}</bdi></td>
        <td><bdi>${st.safetyAlerts.length}</bdi></td>
        <td><bdi>${st.mentorTier3Count}</bdi></td>
        <td><bdi>${st.xp} XP</bdi></td>
        <td><bdi>${selfStr}</bdi></td>
        <td><bdi>${confirmedStr}</bdi></td>
      </tr>`;
    })
    .join('\n');

  const cols =
    lang === 'ar'
      ? ['الطالب', 'مرحلة PRIMM', 'التوقّع', 'تنبيهات السلامة', 'تصعيد المرشد T3', 'نقاط XP', 'تقييم ذاتي', 'تقييم المشرف']
      : ['Student', 'PRIMM Stage', 'Predict', 'Safety Alerts', 'Tier 3 Mentor', 'XP', 'Self Rubric', 'Confirmed'];

  return `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8">
<title>${escHtml(title)}</title>
<style>
body{font-family:"IBM Plex Sans","IBM Plex Sans Arabic",Cairo,system-ui,sans-serif;color:#0f172a;max-width:980px;margin:28px auto;padding:0 20px;line-height:1.5}
header{border-bottom:3px solid #f59e0b;padding-bottom:12px;margin-bottom:20px}
h1{margin:0;font-size:22px} .meta{color:#475569;font-size:13px;margin-top:4px}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:start}
th{background:#f1f5f9;font-weight:700}
@media print{body{margin:0}}
</style></head><body>
<header>
  <h1>${escHtml(title)}</h1>
  <p class="meta">Arab Gulf STEM Lab · <bdi>${escHtml(cohortCode)}</bdi> · <bdi>${new Date().toISOString().slice(0, 10)}</bdi> · ${students.length} ${lang === 'ar' ? 'طالب' : 'students'}</p>
</header>
<table>
  <thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
  <tbody>${rowsHtml || `<tr><td colspan="8">—</td></tr>`}</tbody>
</table>
<script>window.onload=()=>window.print()</script>
</body></html>`;
}
