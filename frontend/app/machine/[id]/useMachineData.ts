import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { getMachineDetails, Machine, MachineHistory } from "../../../utils/api";
import { useAuth } from "../../../context/AuthContext";

interface UseMachineDataResult {
  machine: Machine | null;
  loading: boolean;
  error: string;
  timeRange: "live" | "24h" | "1w" | "1m";
  setTimeRange: (range: "live" | "24h" | "1w" | "1m") => void;
  trendType: "temperature" | "energyConsumption";
  setTrendType: (type: "temperature" | "energyConsumption") => void;
}

export function useMachineData(): UseMachineDataResult {
  const { token, isLoading } = useAuth();
  const params = useParams();
  const id = params?.id;
  const [machine, setMachine] = useState<Machine | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeRange, setTimeRange] = useState<"live" | "24h" | "1w" | "1m">("live");
  const [trendType, setTrendType] = useState<"temperature" | "energyConsumption">("temperature");
  const socketRef = useRef<Socket | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchMachineAndHistory = useCallback(async () => {
    if (!id || !token) return;

    setLoading(true);
    try {
      const { data, error: apiError } = await getMachineDetails(
        id as string,
        timeRange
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
  }, [id, token, timeRange]);

  useEffect(() => {
    if (isLoading || !id || !token) return;

    fetchMachineAndHistory();

    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    const socket: Socket = io("http://localhost:3001", {
      auth: { token },
      transports: ["websocket"],
    });
    socketRef.current = socket;

    socket.on("machineUpdated", (data: Machine) => {
      if (data.id === Number(id)) {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        if (timeRange === "live") {
          timeoutRef.current = setTimeout(() => {
            setMachine((prev) => {
              if (!prev) return null;

              const newHistoryEntry: MachineHistory = {
                id: 0, // Backend will assign a real ID
                machineId: data.id,
                temperature: data.temperature,
                energyConsumption: data.energyConsumption,
                recordedAt: new Date().toISOString(),
              };

              const updatedHistory = [...(prev.history || []), newHistoryEntry];
              const slicedHistory = updatedHistory.slice(-60);

              return {
                ...prev,
                ...data,
                history: slicedHistory,
              };
            });
          }, 500);
        } else {
          setMachine((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              ...data,
              history: prev.history || [],
            };
          });
        }
      }
    });

    socket.on("connect_error", () => setError("Something went wrong!"));

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [id, token, isLoading, timeRange, fetchMachineAndHistory]);

  useEffect(() => {
    let errorRefreshTimeout: NodeJS.Timeout | null = null;
    if (error) {
      errorRefreshTimeout = setTimeout(() => {
        console.log("Attempting to refresh due to error...");
        fetchMachineAndHistory();
        setError(""); // Clear error after attempting refresh
      }, 10000); // Refresh every 10 seconds
    }

    return () => {
      if (errorRefreshTimeout) {
        clearTimeout(errorRefreshTimeout);
      }
    };
  }, [error, fetchMachineAndHistory]);

  return {
    machine,
    loading,
    error,
    timeRange,
    setTimeRange,
    trendType,
    setTrendType,
  };
}
