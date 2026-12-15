'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import jsQR from 'jsqr';
import css from '@/styles/ActivateFlow.module.css';

/**
 * Activation preview. Everything happens in the browser: the camera, the uploaded photo and the
 * pasted text are decoded locally with jsQR and never sent anywhere. The live version will
 * exchange the request for a signed activation code; this preview contacts no server.
 */

type Source = 'camera' | 'upload' | 'paste';
const SOURCES: Array<[Source, string]> = [
  ['camera', 'Scan with camera'],
  ['upload', 'Upload a photo'],
  ['paste', 'Paste text'],
];

const MAX_REQUEST = 4096;
const MAX_UPLOAD = 15 * 1024 * 1024;
const MAX_DECODE_SIDE = 1600;

/** Returns an error message, or null when the text looks like an activation request. */
function checkRequest(raw: string): string | null {
  const v = raw.trim();
  if (!v) return 'Add the activation request from your Vault Phone.';
  if (v.length > MAX_REQUEST) return 'This is longer than an activation request can be.';
  if (v.startsWith('AGLR1:'))
    return 'This is an activation response, not a request. Scan the request shown on your Vault Phone.';
  if (v.startsWith('AGLC1:')) return null;
  return 'This is not an AIR/GAP activation request. It should start with AGLC1:.';
}

function checkCode(raw: string): string | null {
  const v = raw.trim();
  if (!v) return 'Enter the purchase code you received.';
  return /^AG-[A-Z0-9-]{6,64}$/i.test(v) ? null : 'A purchase code starts with AG- followed by letters and digits.';
}

function decode(img: ImageData): string | null {
  return jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' })?.data ?? null;
}

export function ActivateFlow() {
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState<string | null>(null);
  const [source, setSource] = useState<Source>('camera');
  const [request, setRequest] = useState('');
  const [reqErr, setReqErr] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [done, setDone] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<number | null>(null);
  const attempt = useRef(0); // bumps on every start/stop, so a late camera grant can be discarded
  const [starting, setStarting] = useState(false);

  const stopCamera = () => {
    attempt.current++;
    setStarting(false);
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCameraOn(false);
  };

  useEffect(() => stopCamera, []);
  useEffect(() => {
    if (source !== 'camera') stopCamera();
  }, [source]);

  const accept = (text: string) => {
    setRequest(text);
    const err = checkRequest(text);
    setReqErr(err);
    setNotice(err ? '' : 'Activation request read.');
  };

  const startCamera = async () => {
    setNotice('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setReqErr('This browser cannot use the camera here. Upload a photo of the code or paste it instead.');
      return;
    }
    const id = ++attempt.current;
    setStarting(true);
    let s: MediaStream | null = null;
    try {
      s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      const v = video.current;
      // Stopped, switched tab or unmounted while the permission prompt was open: release at once.
      if (id !== attempt.current || !v) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = s;
      setCameraOn(true);
      setStarting(false);
      v.srcObject = s;
      await v.play();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      timer.current = window.setInterval(() => {
        if (!v.videoWidth) return;
        canvas.width = v.videoWidth;
        canvas.height = v.videoHeight;
        ctx.drawImage(v, 0, 0);
        const found = decode(ctx.getImageData(0, 0, canvas.width, canvas.height));
        if (found) {
          stopCamera();
          accept(found);
        }
      }, 250);
    } catch {
      s?.getTracks().forEach((t) => t.stop());
      if (id !== attempt.current) return;
      stopCamera();
      setReqErr('Camera access was not allowed. You can upload a photo of the code or paste it instead.');
    }
  };

  const readFile = async (file?: File) => {
    if (!file) return;
    setNotice('');
    if (file.size > MAX_UPLOAD) {
      setReqErr('This image is too large. Use a photo under 15 MB.');
      return;
    }
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, MAX_DECODE_SIDE / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      bmp.close();
      const found = decode(ctx.getImageData(0, 0, canvas.width, canvas.height));
      if (found) accept(found);
      else setReqErr('No code found in this image. Make sure the whole code is sharp and in view.');
    } catch {
      setReqErr('This file could not be read as an image.');
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const c = checkCode(code);
    const r = checkRequest(request);
    setCodeErr(c);
    setReqErr(r);
    if (!c && !r) setDone(true);
  };

  return (
    <form className={css.flow} onSubmit={submit} noValidate>
      <p className={css.preview}>Preview · no request is sent and nothing leaves your browser</p>
      <fieldset className={css.step}>
        <legend>
          <span>1</span> Purchase code
        </legend>
        <label htmlFor="act-code">The code you received after buying AIR/GAP Access</label>
        <input
          id="act-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="AG-XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={!!codeErr}
          aria-describedby={codeErr ? 'act-code-err' : undefined}
        />
        {codeErr && (
          <p id="act-code-err" className={css.err} role="alert">
            {codeErr}
          </p>
        )}
      </fieldset>
      <fieldset className={css.step}>
        <legend>
          <span>2</span> Activation request from your Vault Phone
        </legend>
        <div className={css.tabs} role="tablist" aria-label="How to add the request">
          {SOURCES.map(([s, label]) => (
            <button
              key={s}
              id={`act-tab-${s}`}
              type="button"
              role="tab"
              aria-selected={source === s}
              aria-controls="act-pane"
              className={css.tab}
              onClick={() => {
                setSource(s);
                setReqErr(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={css.pane} id="act-pane" role="tabpanel" aria-labelledby={`act-tab-${source}`}>
          {source === 'camera' && (
            <>
              <div className={css.viewfinder} data-on={cameraOn}>
                <video ref={video} playsInline muted aria-label="Camera preview" />
                {!cameraOn && (
                  <span>
                    The camera starts only when you press the button. Frames are decoded here and never uploaded.
                  </span>
                )}
              </div>
              {cameraOn ? (
                <button type="button" className="btn btn-secondary" onClick={stopCamera}>
                  Stop camera
                </button>
              ) : (
                <button type="button" className="btn btn-secondary" onClick={startCamera} disabled={starting}>
                  {starting ? 'Starting camera…' : 'Start camera'}
                </button>
              )}
            </>
          )}
          {source === 'upload' && (
            <>
              <label htmlFor="act-file">Photo or screenshot of the code</label>
              <input id="act-file" type="file" accept="image/*" onChange={(e) => readFile(e.target.files?.[0])} />
              <p className={css.fine}>The image is read in your browser and not uploaded.</p>
            </>
          )}
          {source === 'paste' && (
            <>
              <label htmlFor="act-paste">Request text (starts with AGLC1:)</label>
              <textarea
                id="act-paste"
                rows={3}
                value={request}
                onChange={(e) => {
                  setRequest(e.target.value);
                  setReqErr(null);
                }}
                spellCheck={false}
              />
            </>
          )}
        </div>
        {/* Live regions stay mounted so screen readers announce the text when it changes. */}
        <p className={notice ? css.ok : undefined} role="status">
          {notice}
        </p>
        <p className={reqErr ? css.err : undefined} role="alert">
          {reqErr}
        </p>
      </fieldset>
      <fieldset className={css.step}>
        <legend>
          <span>3</span> Activation
        </legend>
        {done ? (
          <div className={css.result} role="status">
            <strong>Checks passed.</strong> In the live version your Vault Phone would now receive a signed activation
            code to scan. This preview does not contact a server, so no code is issued.
          </div>
        ) : (
          <button type="submit" className="btn btn-primary">
            Activate
          </button>
        )}
      </fieldset>
    </form>
  );
}
