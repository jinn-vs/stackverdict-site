/** accordion-row list using native <details>, no JS needed. */
export default function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-hairline rounded-[var(--radius-lg)] border border-hairline-strong">
      {faqs.map((f, i) => (
        <details key={i} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-bold text-ink">
            {f.question}
            <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-primary transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
