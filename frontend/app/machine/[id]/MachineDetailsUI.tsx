import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useRouter } from "next/navigation";
import { logoutUser } from "../../../utils/api";
import { useMachineData } from "./useMachineData";
import { useMemo, useEffect } from "react";
import { MachineDetailsSkeleton } from "./MachineDetailsSkeleton";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface MachineDetailsUIProps {
  id: string;
}

export default function MachineDetailsUI({ id }: MachineDetailsUIProps) {
  const router = useRouter();
  const { machine, loading, error, timeRange, setTimeRange, trendType, setTrendType } = useMachineData();

  const handleLogout = () => {
    logoutUser();
    router.push("/");
  };

  const trendValues = useMemo(() => {
    return (machine?.history || []).map((data) =>
      trendType === "temperature" ? data.temperature : data.energyConsumption
    );
  }, [machine?.history, trendType]);

  const temperatureLabels = useMemo(() => {
    return (machine?.history || []).map((data) => {
      const date = new Date(data.recordedAt);
      if (timeRange === '24h') {
        return date.getHours().toString(); // Display only the hour
      } else if (timeRange === '1w' || timeRange === '1m') {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      } else {
        return date.toLocaleTimeString();
      }
    });
  }, [machine?.history, timeRange]);

  const chartData = useMemo(() => {
    const label = trendType === "temperature" ? "Temperature (°C)" : "Energy Consumption (kWh)";
    const borderColor = trendType === "temperature" ? "rgb(59, 130, 246)" : "rgb(16, 185, 129)";
    const backgroundColor = (ctx: any) => {
      const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 300);
      gradient.addColorStop(0, trendType === "temperature" ? "rgba(59,130,246,0.4)" : "rgba(16,185,129,0.4)");
      gradient.addColorStop(1, trendType === "temperature" ? "rgba(59,130,246,0)" : "rgba(16,185,129,0)");
      return gradient;
    };

    return {
      labels: temperatureLabels,
      datasets: [
        {
          label: label,
          data: trendValues,
          borderColor: borderColor,
          fill: true,
          backgroundColor: backgroundColor,
          tension: 0.35,
        },
      ],
    };
  }, [temperatureLabels, trendValues, trendType]);

  const chartOptions = useMemo(() => {
    return {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: `${trendType === "temperature" ? "Temperature" : "Energy Consumption"} Trend (${timeRange})`,
          color: "var(--foreground)",
        },
      },
      scales: {
        x: {
          ticks: { color: "var(--foreground)" },
          grid: {
            display: false,
            borderColor: "var(--card-border)",
          },
        },
        y: {
          beginAtZero: false,
          ticks: { color: "var(--foreground)" },
          grid: {
            color: "var(--card-border)",
            borderColor: "var(--card-border)",
          },
        },
      },
      layout: {
        padding: {
          left: 10,
          right: 10,
          top: 10,
          bottom: 10,
        },
      },
    };
  }, [timeRange, trendType]);

  const TimeRangeToggle = () => (
    <div className="flex justify-center -mt-2 space-x-2">
      {[ "live", "24h", "1w", "1m" ].map((range) => (
        <button
          key={range}
          onClick={() => setTimeRange(range as "live" | "24h" | "1w" | "1m")}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200
            ${timeRange === range
              ? "bg-blue-600 text-white shadow-md"
              : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600"
            } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
        >
          {range === "24h" ? "Past 24 Hours" : range === "1w" ? "Past 1 Week" : range === "1m" ? "Past 1 Month" : "Live"}
        </button>
      ))}
    </div>
  );

  const TrendTypeToggle = () => (
    <div className="relative">
      <select
        value={trendType}
        onChange={(e) => setTrendType(e.target.value as "temperature" | "energyConsumption")}
        className="appearance-none bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 py-2 pl-4 pr-10 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 shadow-md transition-all duration-200 cursor-pointer"
      >
        <option value="temperature">Temperature</option>
        <option value="energyConsumption">Energy Consumption</option>
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-neutral-700 dark:text-neutral-200">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
        </svg>
      </div>
    </div>
  );

  if (loading) return <MachineDetailsSkeleton />;
  if (error) return <div className="text-red-500 dark:text-red-400 text-center py-12 text-xl font-medium animate-shake">{error}</div>;
  if (!machine) return <div className="text-center py-12 text-xl font-medium text-neutral-600 dark:text-neutral-300">No machine found.</div>;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="flex items-center justify-between p-4 sm:p-6 lg:p-8 border-b border-[var(--card-border)] bg-white dark:bg-neutral-900 shadow-sm">
        <button onClick={() => router.push('/dashboard')} className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all duration-200 transform hover:scale-[1.02] active:scale-95">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          <span>Dashboard</span>
        </button>
        <button className="px-4 py-2 bg-rose-600 text-white rounded-md shadow-md hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-opacity-50 transition-all duration-200 transform hover:scale-[1.02] active:scale-95" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="container mx-auto mt-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-white dark:bg-neutral-900 rounded-lg shadow-md p-6">
            <h1 className="text-3xl font-bold mb-6 text-center text-[var(--foreground)]">{machine.name}</h1>
            <div className="space-y-4 text-lg">
              <div className="flex items-center justify-between py-2 border-b border-neutral-200 dark:border-neutral-700">
                <span className="font-medium">Status:</span>
                <span className={`px-3 py-1 inline-flex text-sm leading-5 font-medium rounded-full ${machine.status === 'Running' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-800 dark:text-emerald-100' : machine.status === 'Idle' ? 'bg-amber-100 text-amber-800 dark:bg-amber-800 dark:text-amber-100' : 'bg-rose-100 text-rose-800 dark:bg-rose-800 dark:text-rose-100'} transition-all duration-300`}>
                  {machine.status}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-neutral-200 dark:border-neutral-700">
                <span className="font-medium">Temperature:</span>
                <span className="text-lg font-semibold">{machine.temperature}°C</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="font-medium">Energy Consumption:</span>
                <span className="text-lg font-semibold">{machine.energyConsumption} kWh</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white dark:bg-neutral-900 rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-4 text-[var(--foreground)] text-center">{trendType === "temperature" ? "Temperature" : "Energy Consumption"} Trend</h2>
            <div className="flex flex-col sm:flex-row justify-between items-end mb-6 space-y-4 sm:space-y-0">
              <TimeRangeToggle />
              <TrendTypeToggle />
            </div>
            <div>
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
