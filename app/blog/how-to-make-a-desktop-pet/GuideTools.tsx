'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './guide.module.css';

export function CopyBlock({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState('Copy');
  const code = useRef<HTMLElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copied!');
    } catch {
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
      setStatus('Select & copy');
    }
  }
  return <div className={styles.block}>
    <div><strong>{label}</strong><button type="button" onClick={copy} aria-live="polite">{status}</button></div>
    <pre tabIndex={0}><code ref={code}>{text}</code></pre>
  </div>;
}

export function Kaka({ desktop = false }: { desktop?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [position, setPosition] = useState({ x: 100, y: 96 });
  const [dragging, setDragging] = useState(false);
  const paused = useRef(false);

  useEffect(() => {
    const pet = video.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    function sync() {
      if (!visible || document.hidden || motion.matches || paused.current) pet.pause();
      else void pet.play().catch(() => {});
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(pet);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  function toggle() {
    const pet = video.current!;
    paused.current = !pet.paused;
    if (paused.current) pet.pause();
    else void pet.play().catch(() => setUnavailable(true));
  }
  function move(x: number, y: number) {
    const clamp = (value: number) => Math.min(100, Math.max(0, value));
    setPosition({ x: clamp(x), y: clamp(y) });
  }
  const clip = <video ref={video} src="/media/kaka/kaka-happy.webm" muted playsInline loop
    poster="/media/kaka-showcase/happy-thumb.png" preload="none" aria-label="Kaka in his red harness beside a yellow duck"
    onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setUnavailable(true)} />;

  return <>
    {desktop ? <div className={styles.dragArea}>
      <div className={styles.pet} role="group" aria-label="Move Kaka by dragging or using arrow keys" tabIndex={0}
        style={{left: position.x+'%', top: position.y+'%', transform: 'translate(-'+position.x+'%, -'+position.y+'%)'}}
        onKeyDown={e => {
          if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
          e.preventDefault();
          move(position.x + (e.key === 'ArrowRight' ? 8 : e.key === 'ArrowLeft' ? -8 : 0),
            position.y + (e.key === 'ArrowDown' ? 8 : e.key === 'ArrowUp' ? -8 : 0));
        }}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); }}
        onLostPointerCapture={() => setDragging(false)}
        onPointerMove={e => {
          if (!dragging || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const rect = e.currentTarget.parentElement!.getBoundingClientRect();
          const pet = e.currentTarget.getBoundingClientRect();
          move(100 * (e.clientX - rect.x - pet.width/2) / (rect.width - pet.width),
            100 * (e.clientY - rect.y - pet.height/2) / (rect.height - pet.height));
        }}>{clip}</div>
    </div> : clip}
    {unavailable ? <a className={styles.pause} href="/media/make/kaka-happy-windows.mp4">Watch MP4</a>
      : <button type="button" className={styles.pause} onClick={toggle} aria-label={playing ? 'Pause Kaka' : 'Play Kaka'}>{playing ? 'Ⅱ' : '▶'}</button>}
  </>;
}

export function WindowsClip({ recording }: { recording: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [fallback, setFallback] = useState(false);

  function toggle() {
    const clip = ref.current;
    if (!clip) return;
    if (!clip.paused) clip.pause();
    else void clip.play().catch(() => setFallback(true));
  }

  return <>
    <video ref={ref} muted playsInline controls={fallback} preload="none"
      poster={recording + '-poster.jpg'} src={recording + '.mp4'}
      aria-label="Kaka turns his head beside the yellow duck as the window disappears on Windows"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onEnded={() => setPlaying(false)} />
    {!fallback && <button type="button" className={styles.recordingToggle} onClick={toggle}
      aria-label={playing ? 'Pause Windows recording' : 'Play Windows recording'}>
      <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
    </button>}
  </>;
}
