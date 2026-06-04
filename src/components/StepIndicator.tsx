interface StepIndicatorProps {
  steps: string[];
  current: number;
}

export default function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <nav className="stepper" aria-label="Progress">
      {steps.map((label, i) => {
        const state = i === current ? "active" : i < current ? "done" : "";
        return (
          <div key={label} className={`step-item ${state}`}>
            <span className="step-bullet">{i < current ? "✓" : i + 1}</span>
            <span className="step-label">{label}</span>
          </div>
        );
      })}
    </nav>
  );
}
