"use client";

import { useState, type Dispatch, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { validateDraft, type Draft, type DraftAction } from "@/lib/add-question/draft";
import type { CatalogSubject } from "@/lib/catalog";
import { MISTAKE_TYPE_LABELS, MISTAKE_TYPES } from "@/lib/questions";
import { subjectLabel } from "@/lib/subject-label";

type ReviewFormProps = {
  draft: Draft;
  dispatch: Dispatch<DraftAction>;
  catalog: CatalogSubject[];
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  saveError: string | null;
};

export function ReviewForm({
  draft,
  dispatch,
  catalog,
  onCancel,
  onSave,
  saving,
  saveError,
}: ReviewFormProps) {
  // Errors appear after the first try and then disappear as fields are fixed.
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? validateDraft(draft) : {};

  const topics = catalog.find((s) => s.id === draft.subjectId)?.topics ?? [];
  const analyzing = draft.analysis.status === "running";
  const saveLabel = draft.analysis.status === "done" ? "Deftere ekle ve çözümü gör" : "Deftere ekle";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const { subject, topic, mistake } = validateDraft(draft);
    const firstInvalid = subject
      ? "field-subject_id"
      : topic
        ? "field-topic_id"
        : mistake
          ? `mistake-${MISTAKE_TYPES[0]}`
          : null;
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
    else onSave();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[18px]">
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Select
          name="subject_id"
          label="Ders"
          value={draft.subjectId}
          error={errors.subject}
          disabled={saving}
          onChange={(e) => dispatch({ type: "subject_picked", subjectId: e.target.value })}
        >
          <option value="" disabled>
            Ders seç
          </option>
          {catalog.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subjectLabel(subject)}
            </option>
          ))}
        </Select>
        <Select
          name="topic_id"
          label="Konu"
          value={draft.topicId}
          error={errors.topic}
          disabled={!draft.subjectId || saving}
          onChange={(e) => dispatch({ type: "topic_picked", topicId: e.target.value })}
        >
          <option value="" disabled>
            {draft.subjectId ? "Konu seç" : "Önce ders seç"}
          </option>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.name}
            </option>
          ))}
        </Select>
      </div>

      <fieldset disabled={saving} aria-describedby={errors.mistake ? "mistake-error" : undefined}>
        <legend className="mb-2 text-sm font-medium">Neden yanlış yaptın?</legend>
        <div className="flex flex-wrap gap-2">
          {MISTAKE_TYPES.map((type) => (
            <label
              key={type}
              className="relative inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ln px-4 text-sm font-medium transition-colors hover:border-mu has-checked:border-ac has-checked:bg-ac has-checked:text-on-ac has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ac"
            >
              <input
                type="radio"
                id={`mistake-${type}`}
                name="mistake_type"
                value={type}
                checked={draft.mistakeType === type}
                onChange={() => dispatch({ type: "mistake_picked", mistakeType: type })}
                className="sr-only"
              />
              {MISTAKE_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
        {errors.mistake && (
          <p id="mistake-error" className="mt-2 text-sm text-ac2">
            {errors.mistake}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="field-note" className="text-sm font-medium">
          Kendime not (isteğe bağlı)
        </label>
        <textarea
          id="field-note"
          name="note"
          rows={3}
          maxLength={2000} // same limit as the database
          value={draft.note}
          disabled={saving}
          placeholder="Ör. Zincir kuralında içi türevlemeyi unuttum."
          onChange={(e) => dispatch({ type: "note_changed", note: e.target.value })}
          className="resize-y rounded-control border border-ln bg-sf2 px-3 py-2.5 text-tx placeholder:text-mu"
        />
      </div>

      {saveError && (
        <p role="alert" className="rounded-control border border-ac2 px-3.5 py-2.5 text-sm text-ac2">
          {saveError}
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" disabled={analyzing || saving} className="min-h-12 grow">
          {analyzing ? "Soru inceleniyor…" : saving ? "Kaydediliyor…" : saveLabel}
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={saving} className="min-h-12">
          Vazgeç
        </Button>
      </div>
    </form>
  );
}
