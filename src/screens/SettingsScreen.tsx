import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_CLEANUP_PROMPT,
  loadSettings,
  saveSettings,
  type Settings,
} from '../lib/settings';
import { eraseAll } from '../lib/db';
import { useScore } from '../score';
import { webSpeechSupported } from '../lib/stt/webspeech';
import { TwoStepButton } from '../components/TwoStepButton';
import { IconTrash } from '../components/Icons';
import './settings.css';

const MODELS = ['claude-sonnet-5', 'claude-opus-4-8', 'claude-haiku-4-5'];

export function SettingsScreen() {
  const { stats, refresh } = useScore();
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [saved, setSaved] = useState(false);
  const [usage, setUsage] = useState('');
  const savedTimer = useRef(0);

  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
    setSaved(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 1200);
  };

  useEffect(() => {
    void navigator.storage?.estimate?.().then((e) => {
      if (e.usage) setUsage(`${(e.usage / 1024 / 1024).toFixed(1)} MB`);
    });
  }, [stats.notes]);

  const liveOk = webSpeechSupported();

  return (
    <section className="opts">
      <header className="opts__head">
        <h1 className="opts__title">Options</h1>
        <span
          className={`opts__saved px-label${saved ? ' is-on' : ''}`}
          aria-live="polite"
        >
          Saved ✓
        </span>
      </header>

      <div className="opts__group px-panel">
        <h2 className="opts__group-title">Script brain</h2>
        <KeyField
          label="Anthropic API key"
          hint="Powers MAKE SCRIPT. Stored only on this device."
          value={settings.anthropicKey}
          onChange={(v) => update({ anthropicKey: v })}
          placeholder="sk-ant-…"
        />
        <label className="opts__field">
          <span className="px-label">Model</span>
          <select
            className="opts__select"
            value={settings.model}
            onChange={(e) => update({ model: e.target.value })}
          >
            {MODELS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="opts__field">
          <span className="px-label">Cleanup instructions</span>
          <textarea
            className="opts__prompt"
            value={settings.cleanupPrompt}
            onChange={(e) => update({ cleanupPrompt: e.target.value })}
            spellCheck={false}
          />
        </label>
        {settings.cleanupPrompt !== DEFAULT_CLEANUP_PROMPT && (
          <button
            type="button"
            className="px-btn px-btn--ghost px-btn--small"
            onClick={() => update({ cleanupPrompt: DEFAULT_CLEANUP_PROMPT })}
          >
            Reset instructions
          </button>
        )}
      </div>

      <div className="opts__group px-panel">
        <h2 className="opts__group-title">Ears</h2>
        <div className="opts__switch-row" role="radiogroup" aria-label="Transcription engine">
          <button
            type="button"
            role="radio"
            aria-checked={settings.sttEngine === 'webspeech'}
            className={`opts__switch${settings.sttEngine === 'webspeech' ? ' is-on' : ''}`}
            onClick={() => update({ sttEngine: 'webspeech' })}
          >
            <span className="opts__switch-name">Live captions</span>
            <span className="opts__switch-desc">
              Free, instant, Chrome{liveOk ? '' : ' — not available in this browser'}
            </span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={settings.sttEngine === 'whisper'}
            className={`opts__switch${settings.sttEngine === 'whisper' ? ' is-on' : ''}`}
            disabled={!settings.openaiKey}
            onClick={() => update({ sttEngine: 'whisper' })}
          >
            <span className="opts__switch-name">Whisper</span>
            <span className="opts__switch-desc">
              {settings.openaiKey
                ? 'Best Thai accuracy, runs after you stop'
                : 'Add an OpenAI key below to unlock'}
            </span>
          </button>
        </div>
        <KeyField
          label="OpenAI API key (optional)"
          hint="Unlocks Whisper transcription — sharper Thai, ~1¢ per note."
          value={settings.openaiKey}
          onChange={(v) => {
            const patch: Partial<Settings> = { openaiKey: v };
            if (!v && settings.sttEngine === 'whisper') patch.sttEngine = 'webspeech';
            update(patch);
          }}
          placeholder="sk-…"
        />
        <MicField
          value={settings.micDeviceId}
          onChange={(v) => update({ micDeviceId: v })}
        />
      </div>

      <div className="opts__group px-panel">
        <h2 className="opts__group-title">Memory bank</h2>
        <p className="opts__stat">
          {stats.notes} notes · {stats.words} words captured
          {usage && ` · ${usage} used`}
        </p>
        <p className="opts__stat opts__stat--dim">
          Everything lives in this browser. No cloud, no account.
        </p>
        <TwoStepButton
          label="Erase all notes"
          armedLabel="Sure? All gone"
          icon={<IconTrash size={12} />}
          onConfirm={() => {
            void eraseAll().then(refresh);
          }}
        />
      </div>

      <p className="opts__credit px-label">MyThaiVoice · made by Tam · 2026</p>
    </section>
  );
}

function KeyField({
  label,
  hint,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <label className="opts__field">
      <span className="px-label">{label}</span>
      <span className="opts__key-row">
        <input
          type={show ? 'text' : 'password'}
          className="opts__input"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value.trim())}
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          className="px-btn px-btn--ghost px-btn--small"
          onClick={() => setShow(!show)}
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </span>
      <span className="opts__hint">{hint}</span>
    </label>
  );
}

function MicField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [needsPermission, setNeedsPermission] = useState(false);

  const refresh = async () => {
    const all = await navigator.mediaDevices.enumerateDevices();
    const inputs = all.filter((d) => d.kind === 'audioinput');
    setMics(inputs);
    setNeedsPermission(inputs.length > 0 && inputs.every((d) => !d.label));
  };

  useEffect(() => {
    void refresh();
    navigator.mediaDevices.addEventListener('devicechange', refresh);
    return () => navigator.mediaDevices.removeEventListener('devicechange', refresh);
  }, []);

  const askPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      for (const track of stream.getTracks()) track.stop();
      await refresh();
    } catch {
      // user declined — leave the list as-is
    }
  };

  return (
    <label className="opts__field">
      <span className="px-label">Microphone</span>
      {needsPermission ? (
        <button type="button" className="px-btn px-btn--ghost px-btn--small" onClick={askPermission}>
          Allow mic access to list devices
        </button>
      ) : (
        <select
          className="opts__select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">System default</option>
          {mics.map((d, i) => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.label || `Microphone ${i + 1}`}
            </option>
          ))}
        </select>
      )}
      <span className="opts__hint">Used when recording your voice.</span>
    </label>
  );
}
