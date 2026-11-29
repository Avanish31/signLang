export default function StatusBadge({ label, active }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
        active
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-slate-200 bg-white text-slate-600'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
        }`}
      />
      {label}
    </span>
  );
}
