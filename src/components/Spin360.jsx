import { useEffect, useRef, useState } from 'react';
import './Spin360.css';

const PX_PER_FRAME = 40; // how far you drag to turn to the next angle
const FRICTION_MS = 380; // a flung bag loses about two thirds of its speed every 380 ms, like a turntable
const MIN_FLING = 0.006; // angles per ms: slower than this on release and the bag simply stays put
const MAX_SPEED = 0.03; // angles per ms: about four turns a second, however hard it's flung
const STOP_SPEED = 0.0025; // below this the spin hands over to the settle
const SETTLE_MS = 260;
const STEP_MS = 280; // a turn by the buttons or arrow keys

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap = (i, n) => ((i % n) + n) % n;
const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * A drag-to-rotate "360°" view built from photos taken around the bag.
 * Drag (mouse or finger) and let go with some speed to set it spinning; it slows like a turntable and
 * comes to rest on one of the photos. The arrow buttons and arrow keys turn it one angle at a time.
 * While it moves between photos, the two nearest angles blend, so the turn reads as continuous.
 */
export default function Spin360({ frames, alt, zoom = 1, note }) {
  // The turn as a running count of angles: whole numbers are the photos, fractions sit between two
  const [pos, setPos] = useState(0);
  const [blending, setBlending] = useState(false); // between photos only while it spins, settles or steps
  const [hinted, setHinted] = useState(false); // hide the hint once the user has turned the bag
  const posRef = useRef(0);
  const drag = useRef(null);
  const motion = useRef(0); // the running animation frame, if any
  const count = frames.length;
  const index = wrap(Math.round(pos), count);

  // Load every angle once the view is near the screen, so turning never flickers but the eight
  // photos don't compete with the page's main photo on arrival (the view sits well below it)
  const root = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    frames.forEach((src) => {
      new Image().src = src;
    });
  }, [frames, near]);
  useEffect(() => () => cancelAnimationFrame(motion.current), []);

  const place = (p) => {
    posRef.current = p;
    setPos(p);
  };
  const stop = () => {
    cancelAnimationFrame(motion.current);
    motion.current = 0;
  };

  // Ease from where it is to a whole angle: the end of every spin and every step
  const settleTo = (target, duration) => {
    stop();
    const from = posRef.current;
    if (from === target || duration <= 0 || reduced()) {
      place(target);
      setBlending(false);
      return;
    }
    setBlending(true);
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      place(from + (target - from) * easeOut(t));
      if (t < 1) motion.current = requestAnimationFrame(frame);
      else {
        motion.current = 0;
        setBlending(false);
      }
    };
    motion.current = requestAnimationFrame(frame);
  };

  // Let go with speed: it keeps turning, slows with friction, then settles on the angle it's heading for
  const fling = (velocity) => {
    stop();
    setBlending(true);
    let v = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, velocity));
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(now - last, 48); // a stalled frame doesn't throw it forward
      last = now;
      v *= Math.exp(-dt / FRICTION_MS);
      const p = posRef.current + v * dt;
      if (Math.abs(v) < STOP_SPEED) {
        place(p);
        const ahead = v > 0 ? Math.ceil(p - 0.15) : Math.floor(p + 0.15); // finish the turn it was making
        settleTo(ahead, SETTLE_MS);
        return;
      }
      place(p);
      motion.current = requestAnimationFrame(frame);
    };
    motion.current = requestAnimationFrame(frame);
  };

  const turn = (step) => {
    setHinted(true);
    settleTo(Math.round(posRef.current) + step, STEP_MS);
  };

  const onPointerDown = (e) => {
    stop(); // a finger on a spinning bag catches it
    const p = posRef.current;
    drag.current = { x: e.clientX, start: p, samples: [[performance.now(), p]] };
    setBlending(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const p = drag.current.start - (e.clientX - drag.current.x) / PX_PER_FRAME;
    const now = performance.now();
    const samples = drag.current.samples;
    samples.push([now, p]);
    while (samples.length > 2 && now - samples[0][0] > 100) samples.shift(); // speed over the last 0.1 s
    place(p);
    if (Math.round(p) !== Math.round(drag.current.start)) setHinted(true);
  };
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const [t0, p0] = d.samples[0];
    const [t1, p1] = d.samples[d.samples.length - 1];
    // A drag that ended in a pause has no speed left to fling with
    const velocity = t1 > t0 && performance.now() - t1 < 80 ? (p1 - p0) / (t1 - t0) : 0;
    if (Math.abs(velocity) > MIN_FLING && !reduced()) fling(velocity);
    else settleTo(Math.round(posRef.current), 0); // dragging shows whole photos, so it already shows this one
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

  // While it moves, each photo shows in proportion to how near the turn is to its angle
  const opacityOf = (i) => {
    if (!blending) return i === index ? 1 : 0;
    const d = Math.abs(wrap(pos - i + count / 2, count) - count / 2);
    return Math.max(0, 1 - d);
  };

  return (
    <div className="spin360" ref={root} style={{ '--spin-zoom': zoom }}>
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
          <img key={src} src={near ? src : undefined} alt="" draggable="false" style={{ opacity: opacityOf(i) }} />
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
          Drag or flick to turn · 360°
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
