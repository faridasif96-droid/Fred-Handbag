import { useEffect, useRef, useState } from 'react';
import './Spin360.css';

const PX_PER_FRAME = 40; // how far you drag to turn to the next angle

/**
 * A drag-to-rotate "360°" view built from photos taken around the bag.
 * Drag (mouse or finger), use the arrow buttons, or the arrow keys to turn it.
 */
export default function Spin360({ frames, alt, zoom = 1, note }) {
  const [index, setIndex] = useState(0);
  const [hinted, setHinted] = useState(false); // hide the hint once the user has turned the bag
  const drag = useRef(null);
  const count = frames.length;

  // Load every angle up front so turning never flickers.
  useEffect(() => {
    frames.forEach((src) => {
      new Image().src = src;
    });
  }, [frames]);

  const turn = (step) => {
    setIndex((i) => (i + step + count) % count);
    setHinted(true);
  };

  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, start: index };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const steps = Math.round((e.clientX - drag.current.x) / PX_PER_FRAME);
    const next = (((drag.current.start - steps) % count) + count) % count;
    if (next !== index) {
      setIndex(next);
      setHinted(true);
    }
  };
  const endDrag = () => {
    drag.current = null;
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      turn(1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      turn(-1);
    }
  };

  return (
    <div className="spin360" style={{ '--spin-zoom': zoom }}>
      <div
        className="spin360__stage"
        role="slider"
        tabIndex={0}
        aria-label={`${alt}, 360° view. Use the arrow keys to turn the bag.`}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={Math.round((index * 360) / count)}
        aria-valuetext={`${Math.round((index * 360) / count)} degrees`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        {frames.map((src, i) => (
          <img key={src} src={src} alt="" draggable="false" className={i === index ? 'is-active' : ''} />
        ))}
      </div>
      <div className="spin360__bar">
        <button type="button" className="spin360__btn" onClick={() => turn(1)} aria-label="Turn left">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <span className={`spin360__hint${hinted ? ' is-quiet' : ''}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-3-6.7" />
            <path d="M21 3v6h-6" />
          </svg>
          Drag to rotate · 360°
        </span>
        <button type="button" className="spin360__btn" onClick={() => turn(-1)} aria-label="Turn right">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      {note && <p className="spin360__note">{note}</p>}
    </div>
  );
}
