import { config } from 'dotenv';
import axios from 'axios';

config();

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const UPDATE_INTERVAL_TEMP_MS = parseInt(process.env.UPDATE_INTERVAL_TEMP_MS || '5000'); // Default 5 seconds
const UPDATE_INTERVAL_ENERGY_MS = parseInt(process.env.UPDATE_INTERVAL_ENERGY_MS || '10000'); // Default 10 seconds
const NUM_MACHINES_TO_UPDATE = parseInt(process.env.NUM_MACHINES_TO_UPDATE || '3'); // Default 3 machines

interface Machine {
  id: number;
  name: string;
  status: string;
  temperature: number;
  energyConsumption: number;
  updatedAt?: string;
  createdAt?: string;
}

let authToken: string | null = null;

async function login(): Promise<void> {
  try {
    const response = await axios.post(`${API_BASE_URL}/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    authToken = response.data.access_token;
    console.log('Worker logged in successfully!');
  } catch (error: any) {
    console.error('Worker login failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

async function getMachines(): Promise<Machine[]> {
  try {
    const response = await axios.get(`${API_BASE_URL}/machines`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error('Failed to fetch machines:', error.response?.data || error.message);
    return [];
  }
}

async function startWorker(): Promise<void> {
  await login();

  const allMachines = await getMachines();
  if (allMachines.length === 0) {
    console.log('No machines found to update.');
    return;
  }

  const machinesToUpdate = allMachines.slice(0, NUM_MACHINES_TO_UPDATE);
  console.log(`Starting worker to update ${machinesToUpdate.length} machines...`);

  setInterval(() => {
    machinesToUpdate.forEach(async (machine) => {
      try {
        const newTemperature = Math.floor(Math.random() * (100 - 20 + 1)) + 20; // 20-100 C
        await axios.post(
          `${API_BASE_URL}/machines/${machine.id}/update`,
          { temperature: newTemperature },
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        console.log(`Updated machine ${machine.name} (ID: ${machine.id}) - Temp: ${newTemperature}°C`);
      } catch (error: any) {
        console.error(
          `Failed to update temperature for machine ${machine.name} (ID: ${machine.id}):`,
          error.response?.data || error.message
        );
      }
    });
  }, UPDATE_INTERVAL_TEMP_MS);

  setInterval(() => {
    machinesToUpdate.forEach(async (machine) => {
      try {
        const newEnergyConsumption = Math.floor(Math.random() * (1000 - 100 + 1)) + 100; // 100-1000 kWh
        await axios.post(
          `${API_BASE_URL}/machines/${machine.id}/update`,
          { energyConsumption: newEnergyConsumption },
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        console.log(`Updated machine ${machine.name} (ID: ${machine.id}) - Energy: ${newEnergyConsumption} kWh`);
      } catch (error: any) {
        console.error(
          `Failed to update energy consumption for machine ${machine.name} (ID: ${machine.id}):`,
          error.response?.data || error.message
        );
      }
    });
  }, UPDATE_INTERVAL_ENERGY_MS);
}

startWorker();
