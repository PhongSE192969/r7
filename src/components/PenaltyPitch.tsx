import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { OptionKey } from '../types/game';
import { lanes, RESULT_MS, screenX, screenY, type Shot } from '../keeper/sequence';
import './pitch.css';

export type ShotOutcome = 'idle' | 'shooting' | 'goal' | 'saved';

interface PenaltyPitchProps {
  selectedOption: OptionKey | null;
  options: OptionKey[];
  correct: boolean;
  started: number;
  outcome: ShotOutcome;
  disabled: boolean;
  onShoot: (option: OptionKey) => void;
}

const stage = () => import('../keeper/scene');
export function preloadKeeper() {
  void stage().then(module => module.loadKeeper()).catch(() => {
    // A failed preload can retry once the pitch actually mounts.
  });
}

function KeeperCanvas({ shot }: { shot: Shot | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const current = useRef(shot);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  useLayoutEffect(() => { current.current = shot; }, [shot]);
  useEffect(() => {
    const canvas = ref.current!;
    let closed = false;
    let release: (() => void) | undefined;
    const fallback = () => {
      if (closed) return;
      release?.();
      release = undefined;
      setStatus('fallback');
    };
    canvas.addEventListener('webglcontextlost', fallback);
    void stage().then(async module => {
      const gltf = await module.loadKeeper();
      if (closed) return;
      release = module.mountScene(canvas,gltf,() => current.current);
      setStatus('ready');
    }).catch(fallback);
    return () => {
      closed = true;
      canvas.removeEventListener('webglcontextlost', fallback);
      release?.();
    };
  }, []);
  return <>
    <canvas ref={ref} aria-label="Thủ môn 3D và bóng" data-render={status}
      className="absolute inset-0 h-full w-full pointer-events-none" />
    {status !== 'ready' && <>
      <span className="pitch-fallback">{status === 'loading' ? 'Đang tải thủ môn…' : 'Chế độ nhẹ • 3D không khả dụng'}</span>
      <span className="pitch-ball" style={{
        transitionDuration: shot ? RESULT_MS + 'ms' : '0ms',
        left: shot ? screenX(shot.target.x) + '%' : '50%',
        top: shot ? screenY(shot.target.y) + '%' : '88%',
        transform: shot ? 'translate(-50%,-50%) rotate(360deg) scale(.6)' : 'translate(-50%,-50%)'
      }}>⚽</span>
    </>}
  </>;
}

// A fixed 16:9 projection keeps posts, interactive targets and skinned palms aligned.
export const PenaltyPitch: React.FC<PenaltyPitchProps> = ({
  selectedOption, options, correct, started, outcome, disabled, onShoot,
}) => {
  const targets = useMemo(() => lanes(options.length), [options.length]);
  const index = selectedOption ? options.indexOf(selectedOption) : -1;
  const shot = useMemo<Shot | null>(() => index < 0 ? null :
    { target: targets[index], goal: correct, start: started }, [targets, index, correct, started]);
  return (
    <div className="penalty-stage" data-outcome={outcome}>
      <div className="pitch-stands" />
      <div className="pitch-light" /><div className="pitch-light pitch-light-right" />
      <div className="pitch-grass" />
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full" viewBox="0 0 910 512">
        <path d="M0 337H910 M125 337L4 475H906L785 337 M400 512Q455 486 510 512"
          fill="none" stroke="#eefff4" strokeWidth="3" opacity=".65"/>
        <ellipse cx="455" cy="473" rx="12" ry="4" fill="white" opacity=".85" />
        <path d="M89 337L115 308H795L821 337 M89 94L115 123H795L821 94 M115 123V308 M795 123V308"
          stroke="#b5d3e2" strokeWidth="3" opacity=".55" fill="none" />
      </svg>
      <div className="pitch-net" />
      {options.map((option,i) => (
        <button type="button" key={option} aria-label={`Sút vào ô ${option}`}
          disabled={disabled} onClick={() => onShoot(option)}
          className="pitch-target" data-chosen={option === selectedOption}
          style={{
            left: screenX(targets[i].x) + '%',
            top: Math.max(27, screenY(targets[i].y)) + '%',
            width: Math.min(20.16, 65 / options.length) + '%',
            height: targets[i].save === 'Save_Center' ? '16.56%' : '19.32%',
          }}>
          <span>{option}</span>
        </button>
      ))}
      <KeeperCanvas shot={shot} />
      {(outcome === 'goal' || outcome === 'saved') && (
        <div className="pitch-verdict" role="status">
          {outcome === 'goal' ? 'VÀOOO! ⚽🔥 SIUUU!' : shot?.target.save === 'Save_Center' ? 'THỦ MÔN BẮT ĐƯỢC! 🧤' : 'THỦ MÔN CẢN PHÁ! 🧤'}
        </div>
      )}
    </div>
  );
};
