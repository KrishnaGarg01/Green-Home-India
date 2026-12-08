import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FALLBACK_IMG } from "../utils/images";

export default function ImageGallery({ images, alt, children }) {
  const [active, setActive] = useState(0);
  const touchX = useRef(null);
  const count = images.length;

  useEffect(() => { setActive(0); }, [images.join("|")]);

  const go = (i) => setActive((i + count) % count);

  function onTouchStart(e) { touchX.current = e.touches[0].clientX; }
  function onTouchEnd(e) {
    if (touchX.current === null || count < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
    touchX.current = null;
  }

  const arrow = (side) => ({
    position: "absolute", top: "50%", [side]: 10, transform: "translateY(-50%)",
    width: 36, height: 36, borderRadius: "50%", zIndex: 3, cursor: "pointer",
    background: "rgba(8,15,10,0.75)", border: "1px solid var(--border-normal)",
    color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center",
    backdropFilter: "blur(6px)",
  });

  return (
    <div>
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{
          background: "linear-gradient(135deg, var(--bg-card) 0%, var(--bg-muted) 100%)",
          border: "1px solid var(--border-subtle)", borderRadius: 20, overflow: "hidden",
          position: "relative", aspectRatio: 1,
        }}
      >
        <div style={{ position: "absolute", top: "30%", left: "50%", transform: "translateX(-50%)", width: "60%", height: "40%", background: "radial-gradient(ellipse, rgba(74,222,128,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />

        {images.map((src, i) => (
          <img referrerPolicy="no-referrer"
            key={src + i}
            src={src}
            alt={`${alt} - photo ${i + 1}`}
            loading={i === 0 ? "eager" : "lazy"}
            onError={(e) => { e.target.src = FALLBACK_IMG; }}
            style={{
              position: "absolute", inset: 0, width: "100%", height: "100%",
              objectFit: "contain", padding: 32, zIndex: 1,
              opacity: i === active ? 1 : 0,
              transition: "opacity 0.35s ease",
              pointerEvents: "none",
            }}
          />
        ))}

        {children}

        {count > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => go(active - 1)} style={arrow("left")}><ChevronLeft size={18} /></button>
            <button type="button" aria-label="Next photo" onClick={() => go(active + 1)} style={arrow("right")}><ChevronRight size={18} /></button>
            <div style={{ position: "absolute", bottom: 12, right: 12, zIndex: 3, background: "rgba(8,15,10,0.75)", border: "1px solid var(--border-normal)", borderRadius: 99, padding: "3px 10px", fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)" }}>
              {active + 1} / {count}
            </div>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="scrollbar-hide" style={{ display: "flex", gap: 10, marginTop: 12, overflowX: "auto", paddingBottom: 2 }}>
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              style={{
                width: 68, height: 68, flexShrink: 0, borderRadius: 12, cursor: "pointer",
                background: "var(--bg-muted)", padding: 4,
                border: i === active ? "2px solid var(--accent)" : "1px solid var(--border-subtle)",
                boxShadow: i === active ? "0 0 12px rgba(74,222,128,0.25)" : "none",
                opacity: i === active ? 1 : 0.65, transition: "all 0.2s",
              }}
            >
              <img referrerPolicy="no-referrer" src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} onError={(e) => { e.target.src = FALLBACK_IMG; }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
