import { useEffect, useRef, useState } from "react";

/**
 * props:
 *  - src: URL/blob вибраного відео
 *  - fpsPreview: кадрів у секунду для прев'юшок (1..3 — ок)
 *  - height: висота смуги
 *  - onChange({start, end}): віддаємо обрані межі
 */
export default function FrameStrip({ src, fpsPreview = 2, height = 64, onChange }) {
  const railRef = useRef(null);
  const [thumbs, setThumbs] = useState([]);
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);

  // генеруємо прев'ю кадрів у canvas
  useEffect(() => {
    if (!src) return;
    let cancelled = false;

    const video = document.createElement("video");
    video.src = src;
    video.crossOrigin = "anonymous";
    video.preload = "auto";
    video.muted = true;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    (async () => {
      // дочекатися метаданих
      await new Promise(res => {
        if (video.readyState >= 1) res();
        else video.addEventListener("loadedmetadata", res, { once: true });
      });

      const d = video.duration || 0;
      setDuration(d);
      setStart(0);
      setEnd(d);

      // підготуємо канвас з коректними пропорціями
      canvas.height = height;
      canvas.width = Math.round((video.videoWidth / video.videoHeight) * height);

      const step = Math.max(1 / fpsPreview, 0.25); // крок у секундах
      const frames = [];

      for (let t = 0; t <= d; t += step) {
        if (cancelled) return;
        await new Promise(res => {
          const onSeeked = () => {
            requestAnimationFrame(() => {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              frames.push(canvas.toDataURL("image/jpeg", 0.7));
              res();
            });
          };
          video.currentTime = Math.min(t, d);
          video.addEventListener("seeked", onSeeked, { once: true });
        });
      }
      if (!cancelled) setThumbs(frames);
    })();

    return () => { cancelled = true; video.src = ""; };
  }, [src, fpsPreview, height]);

  // повідомляємо батьківський компонент
  useEffect(() => {
    onChange?.({ start, end });
  }, [start, end, onChange]);

  // drag handlers
  const clip = (x, min, max) => Math.max(min, Math.min(max, x));
  const handleDrag = (which) => (e) => {
    const rail = railRef.current;
    if (!rail || duration <= 0) return;
    const rect = rail.getBoundingClientRect();

    const move = (clientX) => {
      const px = clip(clientX - rect.left, 0, rect.width);
      const t = (px / rect.width) * duration;
      if (which === "start") setStart(Math.min(t, end - 0.05));
      else setEnd(Math.max(t, start + 0.05));
    };

    const onMove = (ev) => move(ev.clientX ?? ev.touches?.[0]?.clientX);
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);

    onMove(e.clientX ?? e.touches?.[0]?.clientX);
  };

  const startPct = duration ? (start / duration) * 100 : 0;
  const endPct   = duration ? (end / duration) * 100 : 0;

  return (
    <div style={{ userSelect: "none" }}>
      <div
        ref={railRef}
        style={{
          position: "relative",
          height,
          display: "flex",
          gap: 2,
          overflow: "hidden",
          borderRadius: 8,
          border: "1px solid #333",
          background: "#000",
        }}
      >
        {thumbs.length === 0 ? (
          <div style={{ color: "#aaa", display: "grid", placeItems: "center", width: "100%" }}>
            генеруємо кадри…
          </div>
        ) : (
          thumbs.map((s, i) => (
            <img key={i} src={s} alt="" style={{ height: "100%", objectFit: "cover", flex: "0 0 auto" }} />
          ))
        )}

        {/* overlay для виділення + ручки */}
        <div style={{ position: "absolute", inset: 0 }}>
          <div
            style={{
              position: "absolute",
              top: 0, bottom: 0,
              left: `${startPct}%`,
              right: `${100 - endPct}%`,
              outline: "2px solid #6c63ff",
              boxShadow: "0 0 0 100vmax rgba(0,0,0,.45) inset",
              borderRadius: 8,
            }}
          />
          <div
            onMouseDown={handleDrag("start")}
            onTouchStart={handleDrag("start")}
            style={{
              position: "absolute",
              top: 0, bottom: 0,
              left: `calc(${startPct}% - 9px)`,
              width: 18, background: "#6c63ff",
              borderRadius: 4, cursor: "ew-resize",
            }}
            title={`Start: ${start.toFixed(2)}s`}
          />
          <div
            onMouseDown={handleDrag("end")}
            onTouchStart={handleDrag("end")}
            style={{
              position: "absolute",
              top: 0, bottom: 0,
              left: `calc(${endPct}% - 9px)`,
              width: 18, background: "#6c63ff",
              borderRadius: 4, cursor: "ew-resize",
            }}
            title={`End: ${end.toFixed(2)}s`}
          />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 12, opacity: .85 }}>
        <span>Start: {start.toFixed(2)}s</span>
        <span>End: {end.toFixed(2)}s</span>
        <span>Len: {(end - start).toFixed(2)}s</span>
      </div>
    </div>
  );
}
