'use client';

import { type RefObject, useState } from 'react';
import { MODELS, type ModelId } from '@/lib/chat/models';
import { API_KEY_PATTERN } from '@/lib/chat/protocol';
import type { Settings } from './useChat';

interface SettingsDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  settings: Settings;
  onSave: (settings: Settings) => void;
}

export function SettingsDialog({ dialogRef, settings, onSave }: SettingsDialogProps) {
  const [form, setForm] = useState(settings);
  const [keyError, setKeyError] = useState(false);

  function save() {
    const apiKey = form.apiKey.trim();
    if (form.mode === 'live' && !API_KEY_PATTERN.test(apiKey)) {
      setKeyError(true);
      return;
    }
    // Going back to demo mode also forgets the key.
    const next = { ...form, apiKey: form.mode === 'live' ? apiKey : '' };
    setForm(next);
    onSave(next);
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className='settings'
      aria-labelledby='settings-title'
      onClose={() => {
        setKeyError(false);
        setForm((current) => (current === settings ? current : settings));
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <h2 id='settings-title'>Settings</h2>

        <fieldset>
          <legend>Who answers</legend>
          <label className='choice'>
            <input
              type='radio'
              name='mode'
              checked={form.mode === 'demo'}
              onChange={() => setForm({ ...form, mode: 'demo' })}
            />
            <span>
              Demo
              <small>Shows what the server received. No AI model, no cost.</small>
            </span>
          </label>
          <label className='choice'>
            <input
              type='radio'
              name='mode'
              checked={form.mode === 'live'}
              onChange={() => setForm({ ...form, mode: 'live' })}
            />
            <span>
              A real model, with your OpenRouter key
              <small>OpenRouter charges your account for each message.</small>
            </span>
          </label>
        </fieldset>

        {form.mode === 'live' && (
          <>
            <div className='field'>
              <label htmlFor='api-key'>OpenRouter key</label>
              <input
                id='api-key'
                type='password'
                autoComplete='off'
                spellCheck={false}
                placeholder='sk-or-…'
                value={form.apiKey}
                aria-invalid={keyError}
                aria-describedby='api-key-help'
                onChange={(event) => {
                  setKeyError(false);
                  setForm({ ...form, apiKey: event.target.value });
                }}
              />
              <small id='api-key-help' className={keyError ? 'problem' : undefined}>
                {keyError
                  ? 'This does not look like an OpenRouter key. It should start with sk-or-.'
                  : 'Kept in this tab only and forgotten on reload. It passes through this site’s server on its way to OpenRouter and is not stored there.'}
              </small>
            </div>
            <div className='field'>
              <label htmlFor='model'>Model</label>
              <select
                id='model'
                value={form.model}
                onChange={(event) => setForm({ ...form, model: event.target.value as ModelId })}
              >
                {MODELS.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div className='settings-actions'>
          <button type='button' className='button button-quiet' onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button type='submit' className='button button-main'>
            Save settings
          </button>
        </div>
      </form>
    </dialog>
  );
}
