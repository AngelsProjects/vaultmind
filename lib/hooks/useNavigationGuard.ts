'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export function useNavigationGuard(isDirty: boolean) {
  const router = useRouter();

  const confirm = useCallback(
    (cb: () => void) => {
      if (!isDirty) return cb();

      if (
        window.confirm(
          'You have unsent text. Are you sure you want to leave this page?',
        )
      ) {
        cb();
      }
    },
    [isDirty],
  );

  return {
    push: (href: string) => confirm(() => router.push(href)),
    replace: (href: string) => confirm(() => router.replace(href)),
    back: () => confirm(() => router.back()),
  };
}
