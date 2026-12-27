'use client';

import {
  type ChangeEvent,
  type Dispatch,
  type KeyboardEvent,
  type SetStateAction,
  useDeferredValue,
  useMemo,
  useState,
} from 'react';
import { redact, type Vault } from '@/lib/redaction/redact';
import { MaskedText } from './MaskedText';

const MAX_FILE_BYTES = 100_000;

interface ComposerProps {
  draft: string;
  onDraftChange: Dispatch<SetStateAction<string>>;
  vault: Vault;
  isReplying: boolean;
  onSend: () => void;
  onStop: () => void;
}

export function Composer({ draft, onDraftChange, vault, isReplying, onSend, onStop }: ComposerProps) {
  const [fileError, setFileError] = useState<string | null>(null);
  // Keeps typing smooth on long pastes; sending always masks the current draft.
  const deferredDraft = useDeferredValue(draft);
  const preview = useMemo(() => redact(deferredDraft, vault), [deferredDraft, vault]);

  async function addFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setFileError(null);
    if (file.size > MAX_FILE_BYTES) {
      setFileError(`${file.name} is larger than 100 KB. Paste the relevant part instead.`);
    } else {
      const content = await file.text();
      if (content.includes('\0')) {
        setFileError(`${file.name} is not a text file, so it cannot be checked for secrets.`);
      } else {
        // The draft may have changed while the file was being read.
        onDraftChange((current) => `${current ? `${current}\n\n` : ''}File ${file.name}:\n${content}`);
      }
    }
    input.value = '';
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!isReplying) onSend();
    }
  }

  const count = preview.secretCount;
  const status =
    count === 0 ? 'No secrets found' : `${count} ${count === 1 ? 'secret' : 'secrets'} masked`;

  return (
    <form
      className='composer'
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
    >
      <div className='pane'>
        <label htmlFor='draft' className='pane-title'>
          Your message
        </label>
        <textarea
          id='draft'
          className='pane-body sheet'
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Paste a log, a config file or a question'
          spellCheck={false}
          autoComplete='off'
        />
      </div>

      <section className='pane' aria-labelledby='preview-title'>
        <h2 id='preview-title' className='pane-title'>
          What the AI receives
        </h2>
        <div className='envelope'>
          <div className='pane-body envelope-window' data-testid='preview' tabIndex={0}>
            {draft ? (
              <MaskedText segments={preview.segments} />
            ) : (
              <span className='hint'>The masked version appears here as you type.</span>
            )}
          </div>
        </div>
      </section>

      <div className='composer-actions'>
        <label className='button button-quiet file-button'>
          Add text file
          <input type='file' className='sr-only' onChange={addFile} />
        </label>
        <p className='status' role='status'>
          {fileError ?? (draft ? status : '')}
        </p>
        {/* Without keys React reuses one <button>, and the click on Stop would submit the form. */}
        {isReplying ? (
          <button
            key='stop'
            type='button'
            className='button'
            // Ignores the second click of a double click on Send.
            onClick={(event) => event.detail < 2 && onStop()}
          >
            Stop
          </button>
        ) : (
          <button key='send' type='submit' className='button button-main' disabled={!draft.trim()}>
            {count > 0 ? 'Send masked' : 'Send'}
          </button>
        )}
      </div>
    </form>
  );
}
