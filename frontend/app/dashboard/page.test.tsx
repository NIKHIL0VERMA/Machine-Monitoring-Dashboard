import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import Dashboard from './page';
import { useDashboardData } from './useDashboardData';
import { logoutUser } from '../../utils/api';

// Mock external modules
jest.mock('next/navigation');
jest.mock('./useDashboardData');
jest.mock('../../utils/api');
jest.mock('./DashboardSkeleton', () => ({
  DashboardSkeleton: () => <div data-testid="dashboard-skeleton">Loading...</div>,
}));

const mockMachines = [
  { id: 1, name: 'Machine 1', status: 'Running', temperature: 25, energyConsumption: 100, updatedAt: new Date(), createdAt: new Date() },
  { id: 2, name: 'Machine 2', status: 'Idle', temperature: 20, energyConsumption: 50, updatedAt: new Date(), createdAt: new Date() },
];

describe('Dashboard', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
    (logoutUser as jest.Mock).mockClear();
    (useDashboardData as jest.Mock).mockReturnValue({
      machines: mockMachines,
      loading: false,
      error: '',
    });
  });

  it('should render the dashboard with machine data', async () => {
    render(<Dashboard />);

    expect(screen.getByText('Machine Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Machine 1')).toBeInTheDocument();
      expect(screen.getByText('Running')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument();
      expect(screen.getByText('100')).toBeInTheDocument();
    });

    expect(screen.getByText('Machine 2')).toBeInTheDocument();
    expect(screen.getByText('Idle')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });

  it('should show loading skeleton when loading is true', () => {
    (useDashboardData as jest.Mock).mockReturnValue({
      machines: [],
      loading: true,
      error: '',
    });
    render(<Dashboard />);
    expect(screen.getByTestId('dashboard-skeleton')).toBeInTheDocument();
  });

  it('should show error message when there is an error', () => {
    (useDashboardData as jest.Mock).mockReturnValue({
      machines: [],
      loading: false,
      error: 'Failed to fetch machines',
    });
    render(<Dashboard />);
    expect(screen.getByText('Failed to fetch machines')).toBeInTheDocument();
  });

  it('should call logoutUser and redirect to home on logout button click', async () => {
    render(<Dashboard />);
    const logoutButton = screen.getByText('Logout');
    await userEvent.click(logoutButton);

    expect(logoutUser).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('should navigate to machine details page on row click', async () => {
    render(<Dashboard />);
    const machineRow = screen.getByText('Machine 1').closest('tr');
    if (machineRow) {
      await userEvent.click(machineRow);
    }

    expect(mockPush).toHaveBeenCalledWith('/machine/1');
  });
});
