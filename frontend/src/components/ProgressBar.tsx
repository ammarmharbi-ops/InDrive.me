interface ProgressBarProps {
  value: number;
  max?: number;
}

const ProgressBar = ({ value, max = 100 }: ProgressBarProps) => {
  const percentage = Math.min(100, Math.round((value / max) * 100));

  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full bg-accent transition-all"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export default ProgressBar;
