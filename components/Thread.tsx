import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MaskedText } from './MaskedText';
import type { ThreadMessage } from './useChat';

export function Thread({ messages, isReplying }: { messages: ThreadMessage[]; isReplying: boolean }) {
  const isWaiting = isReplying && messages.at(-1)?.role === 'user';

  return (
    <ol className='thread' aria-label='Conversation'>
      {messages.map((message) => (
        <li key={message.id} className={`message message-${message.role}`}>
          <h2 className='message-author'>{message.role === 'user' ? 'You sent' : 'Reply'}</h2>
          {message.role === 'user' ? (
            <div className='message-sent'>
              <MaskedText segments={message.segments} />
            </div>
          ) : (
            <div className='prose'>
              <Markdown
                remarkPlugins={[remarkGfm]}
                disallowedElements={['img']}
                components={{
                  a: ({ href, children }) => (
                    <a href={href} target='_blank' rel='noopener noreferrer'>
                      {children}
                    </a>
                  ),
                }}
              >
                {message.text}
              </Markdown>
            </div>
          )}
        </li>
      ))}
      {isWaiting && (
        <li className='message waiting' role='status'>
          Waiting for the reply
        </li>
      )}
    </ol>
  );
}
