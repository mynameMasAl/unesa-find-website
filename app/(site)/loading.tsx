export default function SiteLoading() {
  return (
    <div className="container-page animate-pulse pt-5 sm:pt-7">
      <div className="h-8 w-56 rounded-lg bg-[#e5eaf2]" />
      <div className="mt-2 h-4 w-80 max-w-full rounded bg-[#edf1f6]" />
      <div className="mt-5 h-14 w-full rounded-2xl bg-white" />
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="aspect-[4/3] bg-[#e9eef5]" />
            <div className="space-y-2 p-3.5">
              <div className="h-4 w-3/4 rounded bg-[#e5eaf2]" />
              <div className="h-3 w-1/2 rounded bg-[#edf1f6]" />
              <div className="h-3 w-1/3 rounded bg-[#edf1f6]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
