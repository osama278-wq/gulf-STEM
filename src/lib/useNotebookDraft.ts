import { useCallback, useEffect, useRef, useState } from 'react';

export interface NotebookDraftPayload<R extends Record<string, number> = Record<string, number>> {
  title: string;
  hypothesis: string;
  observations: string;
  reflection: string;
  rubricScores?: R;
  savedAtIso: string;
}

export function draftStorageKey(lessonId: string): string {
  return `arab-gulf-stem-lab:notebook-draft:v1:${lessonId}`;
}

export function formatDraftTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function hasDraftContent(draft: {
  title: string;
  hypothesis: string;
  observations: string;
  reflection: string;
}): boolean {
  return (
    draft.title.trim().length > 0 ||
    draft.hypothesis.trim().length > 0 ||
    draft.observations.trim().length > 0 ||
    draft.reflection.trim().length > 0
  );
}

export function parseDraftPayload<R extends Record<string, number>>(
  raw: string | null,
): NotebookDraftPayload<R> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<NotebookDraftPayload<R>>;
    if (!parsed || typeof parsed !== 'object') return null;
    const title = typeof parsed.title === 'string' ? parsed.title : '';
    const hypothesis = typeof parsed.hypothesis === 'string' ? parsed.hypothesis : '';
    const observations = typeof parsed.observations === 'string' ? parsed.observations : '';
    const reflection = typeof parsed.reflection === 'string' ? parsed.reflection : '';
    const savedAtIso =
      typeof parsed.savedAtIso === 'string' ? parsed.savedAtIso : new Date().toISOString();
    if (!hasDraftContent({ title, hypothesis, observations, reflection })) {
      return null;
    }
    return {
      title,
      hypothesis,
      observations,
      reflection,
      rubricScores:
        parsed.rubricScores && typeof parsed.rubricScores === 'object'
          ? (parsed.rubricScores as R)
          : undefined,
      savedAtIso,
    };
  } catch {
    return null;
  }
}

export function useNotebookDraft<R extends Record<string, number>>(
  lessonId: string,
  defaultRubric: R,
  debounceMs = 500,
) {
  const storageKey = draftStorageKey(lessonId);

  const loadInitial = (): {
    title: string;
    hypothesis: string;
    observations: string;
    reflection: string;
    rubricScores: R;
    savedAtIso: string | null;
    restored: boolean;
  } => {
    if (typeof window !== 'undefined') {
      try {
        const parsed = parseDraftPayload<R>(window.localStorage.getItem(storageKey));
        if (parsed) {
          return {
            title: parsed.title,
            hypothesis: parsed.hypothesis,
            observations: parsed.observations,
            reflection: parsed.reflection,
            rubricScores: parsed.rubricScores
              ? { ...defaultRubric, ...parsed.rubricScores }
              : { ...defaultRubric },
            savedAtIso: parsed.savedAtIso,
            restored: true,
          };
        }
      } catch {
        // Ignore storage read failures
      }
    }
    return {
      title: '',
      hypothesis: '',
      observations: '',
      reflection: '',
      rubricScores: { ...defaultRubric },
      savedAtIso: null,
      restored: false,
    };
  };

  const initialRef = useRef(loadInitial());
  const [title, setTitle] = useState(initialRef.current.title);
  const [hypothesis, setHypothesis] = useState(initialRef.current.hypothesis);
  const [observations, setObservations] = useState(initialRef.current.observations);
  const [reflection, setReflection] = useState(initialRef.current.reflection);
  const [rubricScores, setRubricScores] = useState<R>(initialRef.current.rubricScores);
  const [savedAtIso, setSavedAtIso] = useState<string | null>(initialRef.current.savedAtIso);
  const [restoredFromDraft, setRestoredFromDraft] = useState<boolean>(initialRef.current.restored);

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (typeof window === 'undefined') return;

    const timer = window.setTimeout(() => {
      try {
        if (!hasDraftContent({ title, hypothesis, observations, reflection })) {
          window.localStorage.removeItem(storageKey);
          setSavedAtIso(null);
          return;
        }
        const nowIso = new Date().toISOString();
        const payload: NotebookDraftPayload<R> = {
          title,
          hypothesis,
          observations,
          reflection,
          rubricScores,
          savedAtIso: nowIso,
        };
        window.localStorage.setItem(storageKey, JSON.stringify(payload));
        setSavedAtIso(nowIso);
      } catch {
        // Ignore storage quota errors
      }
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [title, hypothesis, observations, reflection, rubricScores, storageKey, debounceMs]);

  const clearDraft = useCallback(() => {
    setTitle('');
    setHypothesis('');
    setObservations('');
    setReflection('');
    setRubricScores({ ...defaultRubric });
    setSavedAtIso(null);
    setRestoredFromDraft(false);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore
      }
    }
  }, [defaultRubric, storageKey]);

  return {
    title,
    setTitle,
    hypothesis,
    setHypothesis,
    observations,
    setObservations,
    reflection,
    setReflection,
    rubricScores,
    setRubricScores,
    savedAtIso,
    savedAtTime: formatDraftTime(savedAtIso),
    restoredFromDraft,
    clearDraft,
  };
}
