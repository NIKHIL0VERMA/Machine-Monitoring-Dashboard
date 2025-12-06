export const MachineDetailsSkeleton = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
      <div className="lg:col-span-1 bg-white dark:bg-neutral-900 rounded-lg shadow-md p-6 h-72"></div>
      <div className="lg:col-span-2 bg-white dark:bg-neutral-900 rounded-lg shadow-md p-6 h-96">
        <div className="h-8 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2 mb-6 mx-auto"></div>
        <div className="flex justify-center mb-6 space-x-4">
          <div className="h-10 w-24 bg-neutral-200 dark:bg-neutral-700 rounded-lg"></div>
          <div className="h-10 w-24 bg-neutral-200 dark:bg-neutral-700 rounded-lg"></div>
          <div className="h-10 w-24 bg-neutral-200 dark:bg-neutral-700 rounded-lg"></div>
          <div className="h-10 w-24 bg-neutral-200 dark:bg-neutral-700 rounded-lg"></div>
        </div>
        <div className="h-64 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
      </div>
    </div>
  );
