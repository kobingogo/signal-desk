type ScorePairProps = Readonly<{
  sourceCredibility: number;
  evidenceStrength: number;
}>;

function scoreWidth(score: number): string {
  return `${Math.max(0, Math.min(100, score))}%`;
}

export function ScorePair({
  sourceCredibility,
  evidenceStrength
}: ScorePairProps): JSX.Element {
  return (
    <div className="score-pair">
      <div className="score-mini">
        <span>来源</span>
        <div className="score-bar">
          <span style={{ width: scoreWidth(sourceCredibility) }} />
        </div>
        <span>{sourceCredibility}</span>
      </div>
      <div className="score-mini">
        <span>证据</span>
        <div className="score-bar">
          <span style={{ width: scoreWidth(evidenceStrength) }} />
        </div>
        <span>{evidenceStrength}</span>
      </div>
    </div>
  );
}
