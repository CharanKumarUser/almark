export default function CategoriesLoading() {
  return (
    <div className="container space-y-6 py-24">
      <div className="h-48 animate-pulse rounded-4xl bg-[#e8f2fa]/80" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-44 animate-pulse rounded-[1.65rem] bg-[#e8f2fa]/70"
          />
        ))}
      </div>
    </div>
  );
}
