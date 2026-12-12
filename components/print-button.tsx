"use client";

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-ghost px-4 py-2">
      طباعة / حفظ PDF
    </button>
  );
}
