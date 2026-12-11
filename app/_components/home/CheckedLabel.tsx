// The label sits in its own element: Chrome's page translation swaps bare text nodes for <font>,
// and React then can't insert the checkmark before a node it no longer finds (insertBefore crash).
export function CheckedLabel({ active, label }: { active: boolean; label: string }) {
  return (
    <>
      {active && <span aria-hidden="true">✓ </span>}<span>{label}</span>
    </>
  );
}
