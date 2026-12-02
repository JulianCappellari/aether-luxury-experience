/**
 * Hover/focus label roll: the label slides up and an identical copy rolls in
 * from below. The copy is CSS generated content with empty alt text, so the
 * accessible name stays the visible label once.
 */
export function RollText({ children }: { children: string }) {
  return (
    <span className="roll">
      <span data-text={children}>{children}</span>
    </span>
  );
}
