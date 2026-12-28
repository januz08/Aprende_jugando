import { useEffect, useRef, useState } from 'react';
import { TEXTS } from '../../i18n/es-419';

export function ParentalGate({
  a,
  b,
  onSuccess,
  onClose
}: {
  a: number;
  b: number;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const check = () => {
    if (Number(val) === a * b) {
      onSuccess();
    } else {
      setErr(TEXTS.parents.gateErr);
    }
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="gateTitle">
      <div className="card">
        <h3 id="gateTitle" style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 700 }}>
          {TEXTS.parents.gateTitle}
        </h3>
        <p className="sub">Para entrar, responde: ¿cuánto es {a} × {b}?</p>
        <div className="field">
          <input
            ref={inputRef}
            type="number"
            inputMode="numeric"
            aria-label="Respuesta"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && check()}
          />
          <button type="button" className="btn" onClick={check}>
            {TEXTS.parents.gateOk}
          </button>
        </div>
        {err && (
          <p className="small" role="alert" style={{ color: 'var(--coral)', fontWeight: 600 }}>
            {err}
          </p>
        )}
        <button type="button" className="btn alt" onClick={onClose}>
          {TEXTS.parents.cancel}
        </button>
      </div>
    </div>
  );
}
