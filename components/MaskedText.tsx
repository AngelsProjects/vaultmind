import type { Segment } from '@/lib/redaction/redact';

export function MaskedText({ segments }: { segments: Segment[] }) {
  return segments.map((segment, index) =>
    segment.kind === 'text' ? (
      <span key={index}>{segment.text}</span>
    ) : (
      <span key={index} className='mask' title={segment.placeholder}>
        <span className='mask-label'>
          {segment.label} {segment.placeholder.match(/\d+(?=\]$)/)?.[0]}
        </span>
      </span>
    ),
  );
}
