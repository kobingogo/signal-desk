type ProgressPipeProps = Readonly<{
  value: number;
  dangerAtEnd?: boolean;
}>;

export function ProgressPipe({
  value,
  dangerAtEnd = false
}: ProgressPipeProps): JSX.Element {
  const normalizedValue = Math.max(0, Math.min(5, value));

  return (
    <div className="progress-pipe" aria-label={`验证进度 ${normalizedValue}/5`}>
      {Array.from({ length: 5 }, (_, index) => {
        const isFilled = index < normalizedValue;
        const isLastFilled = index === normalizedValue - 1;
        const toneClass =
          dangerAtEnd && isLastFilled ? "progress-dot-weak" : "progress-dot-done";

        return (
          <span
            aria-hidden="true"
            className={`progress-dot ${isFilled ? toneClass : ""}`.trim()}
            key={index}
          />
        );
      })}
    </div>
  );
}
