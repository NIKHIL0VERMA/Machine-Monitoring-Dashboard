export const DashboardSkeleton = () => {
  return (
    <div className="grid grid-cols-1 gap-8 animate-pulse">
      <div className="bg-[var(--card-background)] rounded-xl shadow-lg border border-[var(--card-border)] overflow-hidden">
        <table className="min-w-full table-auto border-collapse">
          <thead>
            <tr>
              <th className="px-6 py-4 bg-neutral-100 dark:bg-neutral-700 text-left text-sm font-semibold text-neutral-700 dark:text-neutral-200 uppercase tracking-wider"></th>
              <th className="px-6 py-4 bg-neutral-100 dark:bg-neutral-700 text-left text-sm font-semibold text-neutral-700 dark:text-neutral-200 uppercase tracking-wider"></th>
              <th className="px-6 py-4 bg-neutral-100 dark:bg-neutral-700 text-left text-sm font-semibold text-neutral-700 dark:text-neutral-200 uppercase tracking-wider"></th>
              <th className="px-6 py-4 bg-neutral-100 dark:bg-neutral-700 text-left text-sm font-semibold text-neutral-700 dark:text-neutral-200 uppercase tracking-wider"></th>
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} className="border-b border-neutral-200 dark:border-neutral-700 h-16">
                <td className="px-6 py-4"><div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4"></div></td>
                <td className="px-6 py-4"><div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2"></div></td>
                <td className="px-6 py-4"><div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/3"></div></td>
                <td className="px-6 py-4"><div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-2/3"></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
