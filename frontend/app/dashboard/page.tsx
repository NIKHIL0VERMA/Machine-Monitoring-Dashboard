"use client";
import { useRouter } from "next/navigation";
import { logoutUser } from "../../utils/api";
import { useDashboardData } from "./useDashboardData";
import { DashboardSkeleton } from "./DashboardSkeleton";

interface Machine {
  id: number;
  name: string;
  status: string;
  temperature: number;
  energyConsumption: number;
}

export default function Dashboard() {
  const { machines, loading, error } = useDashboardData();
  const router = useRouter();

  const handleLogout = () => {
    logoutUser();
    router.push("/");
  };

  const onRowClick = (id: number) => router.push(`/machine/${id}`);

  return (
    <div className="min-h-screen bg-[var(--background)] p-6 sm:p-8">
      <div className="flex items-center justify-between mb-8 lg:mb-10">
        <h1 className="text-4xl font-extrabold text-[var(--foreground)]">Machine Dashboard</h1>
        <button className="px-6 py-2 bg-rose-600 text-white rounded-lg shadow-md hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-opacity-50 transition-all duration-200 transform hover:scale-[1.02] active:scale-95" onClick={handleLogout}>
          Logout
        </button>
      </div>
      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <div className="text-red-500 dark:text-red-400 text-center py-10 text-xl font-medium animate-shake">{error}</div>
      ) : (
        <div className="bg-[var(--card-background)] rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-[var(--card-border)]">
          <table className="min-w-full table-auto border-collapse">
            <thead>
              <tr>
                <th className="px-6 py-4 bg-neutral-100 dark:bg-neutral-700 text-left text-sm font-semibold text-neutral-700 dark:text-neutral-200 uppercase tracking-wider">Machine Name</th>
                <th className="px-6 py-4 bg-neutral-100 dark:bg-neutral-700 text-left text-sm font-semibold text-neutral-700 dark:text-neutral-200 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 bg-neutral-100 dark:bg-neutral-700 text-left text-sm font-semibold text-neutral-700 dark:text-neutral-200 uppercase tracking-wider">Temperature (°C)</th>
                <th className="px-6 py-4 bg-neutral-100 dark:bg-neutral-700 text-left text-sm font-semibold text-neutral-700 dark:text-neutral-200 uppercase tracking-wider">Energy Consumption (kWh)</th>
              </tr>
            </thead>
            <tbody>
              {machines.map((m) => (
                <tr
                  key={m.id}
                  className="border-b border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-all duration-200 cursor-pointer transform hover:scale-[1.005] hover:shadow-md"
                  onClick={() => onRowClick(m.id)}
                >
                  <td className="px-6 py-4 text-neutral-800 dark:text-neutral-200 font-medium">{m.name}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 inline-flex text-sm leading-5 font-medium rounded-full ${m.status === 'Running' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-800 dark:text-emerald-100' : m.status === 'Idle' ? 'bg-amber-100 text-amber-800 dark:bg-amber-800 dark:text-amber-100' : 'bg-rose-100 text-rose-800 dark:bg-rose-800 dark:text-rose-100'} transition-all duration-300`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-neutral-800 dark:text-neutral-200">{m.temperature}</td>
                  <td className="px-6 py-4 text-neutral-800 dark:text-neutral-200">{m.energyConsumption}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
