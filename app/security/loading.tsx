export default function StaffLoading() {
  return (
    <div className="animate-pulse">
      <div className="h-8 w-72 rounded-lg bg-[#e5eaf2]" />
      <div className="mt-2 h-4 w-96 max-w-full rounded bg-[#edf1f6]" />
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl border border-line bg-white" />
        ))}
      </div>
      <div className="mt-5 h-72 rounded-2xl border border-line bg-white" />
    </div>
  );
}
