"use client";

export function PrintButton({ className, children }: { className: string; children: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      {children}
    </button>
  );
}
