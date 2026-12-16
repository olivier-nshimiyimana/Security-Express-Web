"use client";

import { useEffect, useId, useRef, useState } from "react";

type Labels = {
  label: string;
  takePhoto: string;
  chooseGallery: string;
  hint: string;
  webcam: string;
  camError: string;
  capture: string;
  cancel: string;
  selected: string;
};

type Props = {
  name?: string;
  label?: string;
  labels: Labels;
};

function prefersMobileCapture() {
  if (typeof window === "undefined") return false;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const touch = navigator.maxTouchPoints > 0;
  const mobileUa = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  return mobileUa || (coarse && touch);
}

const pickerBtnClass =
  "inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-white px-3.5 py-3 text-[14px] font-semibold text-[var(--text)] shadow-[var(--shadow-sm)] transition active:bg-[var(--bg-muted)] hover:border-[var(--border-strong)]";

export function GatePhotoField({ name = "gatePhoto", label, labels }: Props) {
  const baseId = useId();
  const cameraId = `${baseId}-camera`;
  const galleryId = `${baseId}-gallery`;
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [fileLabel, setFileLabel] = useState<string | null>(null);
  const [camOpen, setCamOpen] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    setIsMobile(prefersMobileCapture());
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (preview) URL.revokeObjectURL(preview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setSubmitFile(file: File | null) {
    const input = submitRef.current;
    if (!input) return;
    const dt = new DataTransfer();
    if (file) dt.items.add(file);
    input.files = dt.files;
  }

  function applyFile(file: File | null) {
    if (cameraRef.current) cameraRef.current.value = "";
    if (galleryRef.current) galleryRef.current.value = "";
    if (preview) URL.revokeObjectURL(preview);
    if (!file) {
      setPreview(null);
      setFileLabel(null);
      setSubmitFile(null);
      return;
    }
    setFileLabel(file.name || labels.capture);
    setPreview(URL.createObjectURL(file));
    setSubmitFile(file);
  }

  async function openWebcam() {
    setCamError(null);
    setCamOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCamError(labels.camError);
    }
  }

  function closeWebcam() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamOpen(false);
  }

  function snapPhoto() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `gate-${Date.now()}.jpg`, { type: "image/jpeg" });
        applyFile(file);
        closeWebcam();
      },
      "image/jpeg",
      0.9
    );
  }

  return (
    <div className="relative mb-4 min-w-0">
      <p className="mb-1.5 block text-[12.5px] font-semibold tracking-[0.01em] text-[var(--text-muted)]">
        {label ?? labels.label}
      </p>

      {/*
        Mobile browsers often ignore button → hiddenInput.click().
        Native <label htmlFor> is the reliable way to open camera/gallery.
      */}
      <div className="flex flex-col gap-2 sm:flex-row">
        {isMobile ? (
          <label htmlFor={cameraId} className={pickerBtnClass}>
            {labels.takePhoto}
          </label>
        ) : (
          <button type="button" onClick={() => void openWebcam()} className={pickerBtnClass}>
            {labels.takePhoto}
          </button>
        )}
        <label htmlFor={galleryId} className={pickerBtnClass}>
          {labels.chooseGallery}
        </label>
      </div>

      {/* Named field actually submitted with the form */}
      <input
        ref={submitRef}
        type="file"
        name={name}
        accept="image/jpeg,image/png,image/webp,image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      />

      {/* Clipped, not free absolute — free absolute file inputs were blowing mobile page width */}
      <div className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden>
        <input
          id={cameraId}
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          tabIndex={-1}
          onChange={(e) => applyFile(e.target.files?.[0] ?? null)}
        />
        <input
          id={galleryId}
          ref={galleryRef}
          type="file"
          accept="image/*"
          tabIndex={-1}
          onChange={(e) => applyFile(e.target.files?.[0] ?? null)}
        />
      </div>

      {fileLabel ? (
        <p className="mt-2 text-[12.5px] text-[var(--text-muted)]">
          {labels.selected}: {fileLabel}
        </p>
      ) : null}
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt=""
          className="mt-2 h-40 w-full rounded-[var(--radius)] border border-[var(--border)] object-cover sm:h-44"
        />
      ) : null}
      <p className="mt-1.5 break-words text-[12px] text-[var(--text-faint)]">{labels.hint}</p>

      {camOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-[14px] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-md)]">
            <h3 className="text-[15px] font-semibold text-[var(--text)]">{labels.webcam}</h3>
            {camError ? (
              <p className="mt-3 text-[13px] text-[var(--accent)]">{camError}</p>
            ) : (
              <video
                ref={videoRef}
                playsInline
                muted
                className="mt-3 aspect-video w-full rounded-[var(--radius)] bg-black object-cover"
              />
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {!camError ? (
                <button
                  type="button"
                  onClick={snapPhoto}
                  className="min-h-11 rounded-[var(--radius)] bg-[var(--accent)] px-3.5 py-2.5 text-[13.5px] font-semibold text-white"
                >
                  {labels.capture}
                </button>
              ) : null}
              <button
                type="button"
                onClick={closeWebcam}
                className="min-h-11 rounded-[var(--radius)] border border-[var(--border)] bg-white px-3.5 py-2.5 text-[13.5px] font-semibold text-[var(--text)]"
              >
                {labels.cancel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
