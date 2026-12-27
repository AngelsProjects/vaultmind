'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DEFAULT_MODEL, MODELS } from '@/lib/chat/models';
import { EXAMPLE_PROMPT } from '@/lib/redaction/fixtures';
import { Composer } from './Composer';
import { SettingsDialog } from './SettingsDialog';
import { Thread } from './Thread';
import { type Settings, useChat } from './useChat';

/** Version 0.1 left the API key and drafts here, readable by any script on the page. */
const LEGACY_STORAGE_KEYS = [
  'vaultmind_profiles',
  'vaultmind_active_profile',
  'vaultmind-chat-draft',
  'theme',
];

export function Workspace() {
  const [settings, setSettings] = useState<Settings>({
    mode: 'demo',
    apiKey: '',
    model: DEFAULT_MODEL,
  });
  const [draft, setDraft] = useState('');
  const chat = useChat(settings);
  const settingsRef = useRef<HTMLDialogElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const isFollowingRef = useRef(true);
  const isEmpty = chat.messages.length === 0;

  useEffect(() => {
    try {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Storage is blocked, so there is nothing to clean up.
    }
  }, []);

  // Follow the reply as it grows, unless the reader has scrolled up.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        isFollowingRef.current = entry?.isIntersecting ?? false;
      },
      { rootMargin: '0px 0px 80px' },
    );
    if (endRef.current) observer.observe(endRef.current);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!isEmpty && isFollowingRef.current) {
      endRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [chat.messages, chat.error, isEmpty]);

  function send() {
    if (chat.isReplying || !draft.trim()) return;
    isFollowingRef.current = true;
    chat.send(draft);
    setDraft('');
  }

  const modelName = MODELS.find((m) => m.id === settings.model)?.name;

  return (
    <div className={isEmpty ? 'workspace' : 'workspace has-thread'}>
      <header className='top'>
        <h1 className='brand'>Vaultmind</h1>
        <p className='mode'>{settings.mode === 'demo' ? 'Demo mode' : modelName}</p>
        {!isEmpty && (
          <button type='button' className='button button-quiet' onClick={chat.reset}>
            New chat
          </button>
        )}
        <button
          type='button'
          className='button button-quiet'
          onClick={() => settingsRef.current?.showModal()}
        >
          Settings
        </button>
      </header>

      <main className='desk'>
        <div className='scroll'>
          {isEmpty ? (
            <div className='intro'>
              <p className='intro-title'>Ask an AI about your code without handing over your passwords.</p>
              <p>
                Vaultmind finds keys, tokens and passwords while you type and masks them before anything
                leaves your browser. It recognizes known formats, so check the masked version before you send.
              </p>
              <button type='button' className='button' onClick={() => setDraft(EXAMPLE_PROMPT)}>
                Try an example with fake secrets
              </button>
            </div>
          ) : (
            <Thread messages={chat.messages} isReplying={chat.isReplying} />
          )}
          {chat.error && (
            <div className='alert' role='alert'>
              <p>{chat.error}</p>
              <button type='button' className='button' onClick={chat.retry}>
                Try again
              </button>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <Composer
          draft={draft}
          onDraftChange={setDraft}
          vault={chat.vault}
          isReplying={chat.isReplying}
          onSend={send}
          onStop={chat.stop}
        />
      </main>

      <SettingsDialog dialogRef={settingsRef} settings={settings} onSave={setSettings} />
    </div>
  );
}
