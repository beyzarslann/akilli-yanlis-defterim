"use client";

import { useLayoutEffect, useReducer, useRef, useState } from "react";
import { Camera, LoaderCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { requestAnalysis } from "@/lib/add-question/analyze";
import { draftReducer, emptyDraft, newQuestionId } from "@/lib/add-question/draft";
import type { CatalogSubject } from "@/lib/catalog";
import { ImagePrepareError, prepareImage, type ImageErrorCode } from "@/lib/image/prepare";
import { AnalysisBanner } from "./analysis-banner";
import { PhotoInput } from "./photo-input";
import { ReviewForm } from "./review-form";
import { SAVE_ERRORS, saveQuestion } from "./save-question";
import { SavedPanel } from "./saved-panel";
import { Steps } from "./steps";

const PHOTO_ERRORS: Record<ImageErrorCode, string> = {
  unsupported: "Bu dosya açılamadı. JPEG, PNG ya da HEIC bir fotoğraf seç.",
  heic_failed: "Bu HEIC fotoğrafı dönüştürülemedi. Ekran görüntüsünü alıp onu yüklemeyi dene.",
  encode_failed: "Fotoğraf hazırlanamadı. Başka bir fotoğraf dene.",
};

type AddQuestionProps = { userId: string; catalog: CatalogSubject[] };

export function AddQuestion({ userId, catalog }: AddQuestionProps) {
  const [draft, dispatch] = useReducer(draftReducer, emptyDraft);
  const [preparing, setPreparing] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  // Next keeps this page's state after leaving it. Coming back should start a
  // new question, not show the old success message.
  useLayoutEffect(() => () => setSaved(false), []);
  // The running analysis. Aborted when its photo is replaced or removed.
  const request = useRef<AbortController | null>(null);

  async function handlePick(file: File) {
    setPhotoError(null);
    setPreparing(true);
    try {
      const { blob } = await prepareImage(file);
      if (draft.photo) URL.revokeObjectURL(draft.photo.url);
      setSaveError(null);
      dispatch({
        type: "photo_ready",
        photo: { id: newQuestionId(), blob, url: URL.createObjectURL(blob) },
      });
      void analyze(blob);
    } catch (error) {
      // The previous photo, if any, stays.
      setPhotoError(PHOTO_ERRORS[error instanceof ImagePrepareError ? error.code : "encode_failed"]);
    } finally {
      setPreparing(false);
    }
  }

  async function analyze(blob: Blob) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    dispatch({ type: "analysis_started" });
    try {
      const reply = await requestAnalysis(blob, controller.signal);
      if (controller.signal.aborted) return;
      dispatch(
        reply.ok
          ? { type: "analysis_done", result: reply.result }
          : { type: "analysis_failed", code: reply.code },
      );
    } catch {
      // Aborted: a newer photo took over, or the student cancelled.
    }
  }

  function clear() {
    request.current?.abort();
    if (draft.photo) URL.revokeObjectURL(draft.photo.url);
    setPhotoError(null);
    setSaveError(null);
    dispatch({ type: "reset" });
  }

  async function handleSave() {
    const { photo, mistakeType } = draft;
    if (!photo || !mistakeType) return; // the form already checked this
    setSaveError(null);
    setSaving(true);
    const error = await saveQuestion(userId, { ...draft, photo, mistakeType });
    setSaving(false);
    if (error) {
      setSaveError(SAVE_ERRORS[error]);
      return;
    }
    clear();
    setSaved(true);
  }

  if (saved) return <SavedPanel onAddAnother={() => setSaved(false)} />;

  const { photo } = draft;
  const topicName = catalog
    .find((s) => s.id === draft.subjectId)
    ?.topics.find((t) => t.id === draft.topicId)?.name;

  const errorText = photoError && (
    <p role="alert" className="rounded-control border border-ac2 px-3.5 py-2.5 text-sm text-ac2">
      {photoError}
    </p>
  );

  if (!photo) {
    return (
      <div className="flex flex-col gap-6">
        <Steps current={1} />
        <PhotoInput
          onPick={handlePick}
          disabled={preparing}
          className="paper flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-card py-8 pr-6 pl-16 text-center"
        >
          {preparing ? (
            <LoaderCircle aria-hidden size={36} className="text-ac motion-safe:animate-spin" />
          ) : (
            <Camera aria-hidden size={36} className="text-ac" />
          )}
          <span className="font-heading text-xl font-semibold">
            {preparing ? "Fotoğraf hazırlanıyor…" : "Sorunun fotoğrafını seç"}
          </span>
          <span className="max-w-sm text-sm text-mu">
            Tek bir soru görünsün, yazılar net olsun. Fotoğrafı buraya sürükleyip bırakabilirsin.
          </span>
        </PhotoInput>
        {errorText}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Steps current={2} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-3" aria-label="Fotoğraf">
          <div className="paper relative overflow-hidden rounded-card border border-ln pt-7 pr-6 pb-14 pl-16 lg:min-h-[380px]">
            <p className="text-sm font-medium text-mu">Yüklenen soru</p>
            {/* next/image cannot optimize a photo that only exists in this tab. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt="Yüklediğin sorunun fotoğrafı"
              className="mt-3.5 max-h-[45vh] max-w-full -rotate-1 rounded-md bg-[#F7F4EC] p-2 shadow-[0_10px_24px_rgba(0,0,0,.25)] lg:max-h-[60vh]"
            />
            {topicName && (
              <p
                aria-hidden
                className="hand absolute right-5 bottom-3 max-w-[70%] truncate text-[22px]"
              >
                yine {topicName}…
              </p>
            )}
          </div>
          <PhotoInput
            onPick={handlePick}
            disabled={preparing || saving}
            className="flex min-h-[46px] items-center justify-center rounded-control font-medium text-mu"
          >
            {preparing ? "Fotoğraf hazırlanıyor…" : "Başka fotoğraf seç"}
          </PhotoInput>
          {errorText}
        </section>

        <Card className="flex min-w-0 flex-col gap-[18px] md:p-6">
          <AnalysisBanner
            analysis={draft.analysis}
            catalog={catalog}
            onRetry={() => void analyze(photo.blob)}
          />
          <ReviewForm
            key={photo.url} // a new photo starts without old error messages
            draft={draft}
            dispatch={dispatch}
            catalog={catalog}
            onCancel={clear}
            onSave={() => void handleSave()}
            saving={saving}
            saveError={saveError}
          />
        </Card>
      </div>
    </div>
  );
}
