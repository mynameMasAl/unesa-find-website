export default function AdminLoading() {
  return (
    <div className="animate-pulse">
      <div className="h-8 w-64 rounded-lg bg-[#e5eaf2]" />
      <div className="mt-2 h-4 w-96 max-w-full rounded bg-[#edf1f6]" />
      <div className="mt-5 grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-20 rounded-xl border border-line bg-white" />
          ))}
        </div>
        <div className="h-96 rounded-2xl border border-line bg-white" />
      </div>
    </div>
  );
}
