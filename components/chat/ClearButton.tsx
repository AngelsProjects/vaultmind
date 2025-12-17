'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface ClearButtonProps {
  onClear: () => void;
  disabled?: boolean;
  messageCount: number;
}

export function ClearButton({
  onClear,
  disabled = false,
  messageCount,
}: ClearButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleClick = () => {
    if (showConfirm) {
      onClear();
      setShowConfirm(false);
    } else {
      setShowConfirm(true);
      // Auto-reset confirmation after 3 seconds
      setTimeout(() => setShowConfirm(false), 3000);
    }
  };

  return (
    <Button
      onClick={handleClick}
      disabled={disabled}
      variant={showConfirm ? 'danger' : 'secondary'}
      size='md'
      title={`Clear ${messageCount} message${messageCount !== 1 ? 's' : ''}`}
    >
      {showConfirm ? 'Confirm Clear?' : 'Clear'}
    </Button>
  );
}
