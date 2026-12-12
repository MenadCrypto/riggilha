"use client";

import { useRef, useState } from "react";

/** Camera capture for the face photo. Falls back to a normal file input. */
export default function FaceCapture() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [shot, setShot] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [live, setLive] = useState(false);

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 640 },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setLive(true);
    } catch {
      setError("لم تفتح الكاميرا. اسمح للمتصفح بالكاميرا، أو ارفع صورة واضحة لوجهك.");
    }
  }

  function stop() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setLive(false);
  }

  function capture() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 640;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setShot(canvas.toDataURL("image/jpeg", 0.85));
    stop();
  }

  function retake() {
    setShot(null);
    void start();
  }

  return (
    <div className="mt-2">
      <input type="hidden" name="selfieData" value={shot ?? ""} />

      {shot ? (
        <div className="flex flex-wrap items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shot} alt="صورة الوجه" className="h-32 w-32 rounded-2xl border border-mint/40 object-cover" />
          <button type="button" onClick={retake} className="btn-ghost px-4 py-2 text-xs">
            إعادة التصوير
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-ink/40 p-4">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`mx-auto h-40 w-40 rounded-2xl bg-black/40 object-cover ${live ? "" : "hidden"}`}
          />
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {live ? (
              <button type="button" onClick={capture} className="btn-primary px-4 py-2 text-xs">
                التقط الصورة
              </button>
            ) : (
              <button type="button" onClick={start} className="btn-primary px-4 py-2 text-xs">
                فتح الكاميرا
              </button>
            )}
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            صوّر وجهك مباشرة، بلا قبعة ولا نظارة شمسية، وإضاءة جيدة.
          </p>
          {error && <p className="mt-2 text-center text-[11px] text-gold">{error}</p>}
        </div>
      )}

      <div className="mt-3">
        <label className="label">أو ارفع صورة وجهك</label>
        <input type="file" name="selfieFile" accept="image/jpeg,image/png,image/webp" className="field" />
      </div>
    </div>
  );
}
