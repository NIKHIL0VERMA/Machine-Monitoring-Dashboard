"use client";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { io, Socket } from "socket.io-client";
import { getMachines } from "../../utils/api";

interface Machine {
  id: number;
  name: string;
  status: string;
  temperature: number;
  energyConsumption: number;
}

export const useDashboardData = () => {
  const { token, isLoading } = useAuth();
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoading) return;

    const fetchData = async () => {
      setLoading(true);
      const { data, error: apiError } = await getMachines();
      if (apiError) {
        setError(apiError);
      } else if (data) {
        setMachines(data);
      }
      setLoading(false);
    };
    if (token) fetchData();
  }, [token, isLoading]);

  useEffect(() => {
    if (isLoading || !token) return;

    const socket: Socket = io("http://localhost:3001", {
      auth: { token },
      transports: ["websocket"],
    });
    socket.on("machines", (data: Machine[]) => {
      setMachines(data);
    });
    socket.on("machineUpdated", (update: Machine) => {
      setMachines((old) => old.map((m) => (m.id === update.id ? { ...m, ...update } : m)));
    });
    socket.on("connect_error", () => setError("Socket Error! (Auth?)"));
    return () => {
      socket.disconnect();
    };
  }, [token, isLoading]);

  return { machines, loading, error };
};
