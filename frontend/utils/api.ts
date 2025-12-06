import Cookies from 'js-cookie';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

interface ApiResponse<T> {
  data: T;
  error?: string;
}

export interface MachineHistory {
  id: number;
  machineId: number;
  temperature: number;
  energyConsumption: number;
  recordedAt: string;
}

export interface Machine {
  id: number;
  name: string;
  status: string;
  temperature: number;
  energyConsumption: number;
  updatedAt: string;
  createdAt: string;
  history?: MachineHistory[];
}

interface AuthResponse {
  access_token: string;
}

export const loginUser = async (email: string, password: string): Promise<ApiResponse<AuthResponse>> => {
  try {
    const res = await axios.post(`${API_BASE_URL}/login`, {
      email,
      password,
    });
    Cookies.set("token", res.data.access_token, { expires: 1 });
    return { data: res.data };
  } catch (err: any) {
    return { data: null as any, error: err.response?.data?.message || err.message || "Network error" };
  }
};

export const logoutUser = () => {
  Cookies.remove("token");
};

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export const getMachines = async (): Promise<ApiResponse<Machine[]>> => {
  try {
    const res = await axios.get(`${API_BASE_URL}/machines`, {
      headers: getAuthHeaders(),
    });
    return { data: res.data };
  } catch (err: any) {
    return { data: [], error: err.response?.data?.message || err.message || "Unable to fetch machine data" };
  }
};

export const getMachineDetails = async (
  id: string,
  timeRange: "live" | "24h" | "1w" | "1m" = "live"
): Promise<ApiResponse<Machine>> => {
  try {
    const params: Record<string, string> = { timeRange };

    const res = await axios.get(`${API_BASE_URL}/machines/${id}`, {
      headers: getAuthHeaders(),
      params,
    });
    return { data: res.data };
  } catch (err: any) {
    return { data: null as any, error: err.response?.data?.message || err.message || "Error loading machine details" };
  }
};

export const updateMachine = async (id: number, fields: Partial<Machine>): Promise<ApiResponse<Machine>> => {
  try {
    const res = await axios.post(`${API_BASE_URL}/machines/${id}/update`, fields, {
      headers: getAuthHeaders(),
    });
    return { data: res.data };
  } catch (err: any) {
    return { data: null as any, error: err.response?.data?.message || err.message || "Error updating machine data" };
  }
};
