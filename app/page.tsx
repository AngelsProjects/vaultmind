import { ChatInterface } from '@/components/chat/ChatInterface';

export default function Home() {
  return (
    <main className='flex min-h-screen flex-col'>
      <header className='border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-black'>
        <div className='max-w-5xl mx-auto px-4 py-4'>
          <h1 className='text-xl font-bold'>Vaultmind</h1>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            Privacy-first AI workspace • No data persistence • Memory-only
            conversations
          </p>
        </div>
      </header>

      <div className='flex-1 flex flex-col'>
        <ChatInterface />
      </div>

      <footer className='border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-black'>
        <div className='max-w-5xl mx-auto px-4 py-3 text-xs text-gray-500 dark:text-gray-500'>
          <p>
            🔒 All conversations are memory-only and never persisted. Closing
            this tab will erase all history.
          </p>
        </div>
      </footer>
    </main>
  );
}
