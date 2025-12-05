"use client";
import { useAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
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
import { io, Socket } from "socket.io-client";
import { getMachineDetails, logoutUser } from "../../../utils/api";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface Machine {
  id: number;
  name: string;
  status: string;
  temperature: number;
  energyConsumption: number;
  updatedAt: string;
  createdAt: string;
  history?: Machine[];
}

export default function MachineDetails() {
  const { token, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const [machine, setMachine] = useState<Machine | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeRange, setTimeRange] = useState<"24h" | "1w" | "1m">("24h");

  useEffect(() => {
    if (isLoading || !id || !token) return;

    const fetchMachineAndHistory = async () => {
      setLoading(true);
      try {
        let startTime: Date | undefined = undefined;
        let endTime: Date | undefined = new Date();

        if (timeRange === "24h") {
          startTime = new Date();
          startTime.setHours(startTime.getHours() - 24);
        } else if (timeRange === "1w") {
          startTime = new Date();
          startTime.setDate(startTime.getDate() - 7);
        } else if (timeRange === "1m") {
          startTime = new Date();
          startTime.setMonth(startTime.getMonth() - 1);
        }

        const { data, error: apiError } = await getMachineDetails(
          id as string,
          startTime?.toISOString(),
          endTime?.toISOString()
        );

        if (apiError) {
          setError(apiError);
        } else if (data) {
          setMachine({
            ...data,
            history: data.history || []
          });
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMachineAndHistory();

    const socket: Socket = io("http://localhost:3001", {
      auth: { token },
      transports: ["websocket"],
    });
    socket.on("machineUpdated", (data: Machine) => {
      if (data.id === Number(id)) {
        setMachine((prev) => {
          return {
            ...prev,
            ...data,
          } as Machine;
        });
      }
    });
    socket.on("connect_error", () => setError("Socket Error! (Auth?)"));
    return () => {
      socket.disconnect();
    };
  }, [id, token, isLoading, timeRange]);

  const handleLogout = () => {
    logoutUser();
    router.push("/");
  };

  const temperatureLabels = (machine?.history || []).map((data) =>
    new Date(data.updatedAt).toLocaleTimeString()
  );
  const temperatureValues = (machine?.history || []).map((data) => data.temperature);

  const chartData = {
    labels: temperatureLabels,
    datasets: [
      {
        label: "Temperature (°C)",
        data: temperatureValues,
        fill: false,
        borderColor: "#2563eb",
        backgroundColor: "#60a5fa",
        tension: 0.3,
      },
    ],
  };
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: `Temperature Trend (${timeRange})`,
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

  const onRowClick = (id: number) => router.push(`/machine/${id}`);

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
        {loading ? (
          <div className="text-center py-12 text-xl font-medium text-neutral-600 dark:text-neutral-300 animate-pulse">Loading machine details...</div>
        ) : error ? (
          <div className="text-red-500 dark:text-red-400 text-center py-12 text-xl font-medium animate-shake">{error}</div>
        ) : machine ? (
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
              <h2 className="text-2xl font-bold mb-4 text-[var(--foreground)] text-center">Temperature Trend</h2>
              <div className="flex justify-center mb-6 space-x-4">
                <button
                  onClick={() => setTimeRange("24h")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${timeRange === "24h" ? "bg-blue-600 text-white shadow-sm" : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600"}`}
                >
                  Past 24 Hours
                </button>
                <button
                  onClick={() => setTimeRange("1w")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${timeRange === "1w" ? "bg-blue-600 text-white shadow-sm" : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600"}`}
                >
                  Past 1 Week
                </button>
                <button
                  onClick={() => setTimeRange("1m")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${timeRange === "1m" ? "bg-blue-600 text-white shadow-sm" : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600"}`}
                >
                  Past 1 Month
                </button>
              </div>
              <div>
                <Line data={{ ...chartData, datasets: chartData.datasets.map(dataset => ({ ...dataset, borderColor: 'var(--color-primary-600)', backgroundColor: 'var(--color-primary-300)' })) }} options={chartOptions} />
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-xl font-medium text-neutral-600 dark:text-neutral-300">No machine found.</div>
        )}
      </main>
    </div>
  );
}
