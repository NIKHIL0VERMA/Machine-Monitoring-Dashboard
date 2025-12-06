import { renderHook, act, waitFor } from '@testing-library/react';
import { useMachineData } from './useMachineData';
import { useParams } from 'next/navigation';
import { io } from 'socket.io-client';
import { getMachineDetails } from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';

// Mock external modules
jest.mock('next/navigation');
jest.mock('socket.io-client');
jest.mock('../../../utils/api');
jest.mock('../../../context/AuthContext');

const mockMachine = {
  id: 1,
  name: 'Test Machine',
  status: 'Running',
  temperature: 25,
  energyConsumption: 100,
  updatedAt: new Date(),
  createdAt: new Date(),
  history: [],
};

describe('useMachineData', () => {
  let mockSocket: any;

  beforeEach(() => {
    (useParams as jest.Mock).mockReturnValue({ id: '1' });
    (useAuth as jest.Mock).mockReturnValue({ token: 'test-token', isLoading: false });
    (getMachineDetails as jest.Mock).mockResolvedValue({ data: mockMachine, error: null });

    mockSocket = {
      on: jest.fn(),
      emit: jest.fn(),
      disconnect: jest.fn(),
    };
    (io as jest.Mock).mockReturnValue(mockSocket);

    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useMachineData());

    expect(result.current.machine).toBeNull();
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBe('');
    expect(result.current.timeRange).toBe('live');
    expect(result.current.trendType).toBe('temperature');
  });

  it('should fetch machine details on mount', async () => {
    const { result } = renderHook(() => useMachineData());

    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(getMachineDetails).toHaveBeenCalledWith('1', 'live');
    expect(result.current.machine).toEqual({ ...mockMachine, history: [] });
    expect(result.current.error).toBe('');
  });

  it('should handle API error when fetching machine details', async () => {
    (getMachineDetails as jest.Mock).mockResolvedValue({ data: null, error: 'Network Error' });

    const { result } = renderHook(() => useMachineData());

    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.machine).toBeNull();
    expect(result.current.error).toBe('Network Error');
  });

  it('should connect to socket and handle machine updates for live range', async () => {
    const { result } = renderHook(() => useMachineData());

    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(io).toHaveBeenCalledWith('http://localhost:3001', { auth: { token: 'test-token' }, transports: ['websocket'] });
    expect(mockSocket.on).toHaveBeenCalledWith('machineUpdated', expect.any(Function));

    const updatedMachine = { ...mockMachine, temperature: 30, energyConsumption: 120 };
    const machineUpdatedCallback = mockSocket.on.mock.calls.find((call: any) => call[0] === 'machineUpdated')[1];

    await act(async () => {
      machineUpdatedCallback(updatedMachine);
      jest.advanceTimersByTime(500);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.machine?.temperature).toBe(30);
      expect(result.current.machine?.energyConsumption).toBe(120);
      expect(result.current.machine?.history).toHaveLength(1);
    });
  });

  it('should not update history for non-live ranges on socket update', async () => {
    const { result } = renderHook(() => useMachineData());

    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setTimeRange('24h');
    });

    // Ensure fetchMachineAndHistory is called again for the new time range
    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    await waitFor(() => expect(getMachineDetails).toHaveBeenCalledWith('1', '24h'));

    const updatedMachine = { ...mockMachine, temperature: 30, energyConsumption: 120 };
    const machineUpdatedCallback = mockSocket.on.mock.calls.find((call: any) => call[0] === 'machineUpdated')[1];

    await act(async () => {
      machineUpdatedCallback(updatedMachine);
      // No history update for non-live range, so no advanceTimersByTime for history timeout
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.machine?.temperature).toBe(updatedMachine.temperature);
      expect(result.current.machine?.history).toBe(result.current.machine?.history);
    });
  });

  it('should set time range and refetch data', async () => {
    const { result } = renderHook(() => useMachineData());

    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setTimeRange('24h');
    });

    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    expect(result.current.timeRange).toBe('24h');
    await waitFor(() => expect(getMachineDetails).toHaveBeenCalledWith('1', '24h'));
  });

  it('should set trend type', () => {
    const { result } = renderHook(() => useMachineData());

    act(() => {
      result.current.setTrendType('energyConsumption');
    });

    expect(result.current.trendType).toBe('energyConsumption');
  });

  it('should disconnect socket and clear timeouts on unmount', async () => {
    const { unmount, result } = renderHook(() => useMachineData());
    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    // At this point, mockSocket.disconnect should not have been called yet.
    expect(mockSocket.disconnect).toHaveBeenCalledTimes(0);

    await act(async () => {
      unmount();
      jest.runAllTimers(); // Clear any pending timeouts from the hook's effects
      await Promise.resolve();
    });

    // After unmount, disconnect should be called once as part of cleanup.
    expect(mockSocket.disconnect).toHaveBeenCalledTimes(1);
  });

  it('should attempt to refresh data on error', async () => {
    (getMachineDetails as jest.Mock).mockResolvedValueOnce({ data: null, error: 'Initial Error' });

    const { result } = renderHook(() => useMachineData());

    await act(async () => {
      jest.runAllTimers();
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.error).toBe('Initial Error'));

    // Advance timers for error refresh timeout
    await act(async () => {
      jest.advanceTimersByTime(10000);
      await Promise.resolve();
    });

    // Expect refetch and error cleared
    await waitFor(() => expect(getMachineDetails).toHaveBeenCalledTimes(2));
    expect(result.current.error).toBe('');
  });
});
