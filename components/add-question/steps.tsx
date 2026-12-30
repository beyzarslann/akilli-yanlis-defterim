const STEPS = ["Fotoğraf", "Kontrol et", "Deftere ekle"];

export function Steps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="flex flex-wrap gap-2.5 text-sm font-medium" aria-label="Adımlar">
      {STEPS.map((label, index) => {
        const step = index + 1;
        const active = step === current;
        const look = active
          ? "border-ac bg-ac text-on-ac"
          : step < current
            ? "border-sf2 bg-sf2 text-mu"
            : "border-ln text-mu";
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 ${look}`}
          >
            <b className={step < current ? "text-ac" : ""}>{step}</b> {label}
          </li>
        );
      })}
    </ol>
  );
}
