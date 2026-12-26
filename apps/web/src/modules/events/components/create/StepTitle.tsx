interface StepTitleProps {
  id: string;
  number: number;
  children: string;
}

export function StepTitle({ id, number, children }: StepTitleProps) {
  return (
    <h2 className="step-title" id={id}>
      <span className="step-title__number" aria-hidden="true">
        {number}
      </span>
      {children}
    </h2>
  );
}
