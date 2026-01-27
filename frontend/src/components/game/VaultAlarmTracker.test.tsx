import { render, screen } from '@testing-library/react';
import { VaultAlarmTracker } from './VaultAlarmTracker';

describe('VaultAlarmTracker', () => {
  it('should display expedition number', () => {
    render(
      <VaultAlarmTracker vaultsOpened={0} alarmsTriggered={0} currentHeist={1} />
    );

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Expedition')).toBeInTheDocument();
  });

  it('should display treasures count', () => {
    render(
      <VaultAlarmTracker vaultsOpened={2} alarmsTriggered={0} currentHeist={1} />
    );

    expect(screen.getByText('2/3')).toBeInTheDocument();
    expect(screen.getByText('Treasures')).toBeInTheDocument();
  });

  it('should display traps count', () => {
    render(
      <VaultAlarmTracker vaultsOpened={0} alarmsTriggered={1} currentHeist={1} />
    );

    expect(screen.getByText('1/3')).toBeInTheDocument();
    expect(screen.getByText('Traps')).toBeInTheDocument();
  });

  it('should update when vaults increase', () => {
    const { rerender } = render(
      <VaultAlarmTracker vaultsOpened={0} alarmsTriggered={0} currentHeist={1} />
    );

    // Both treasures and traps show 0/3 initially
    expect(screen.getAllByText('0/3')).toHaveLength(2);

    rerender(
      <VaultAlarmTracker vaultsOpened={1} alarmsTriggered={0} currentHeist={1} />
    );

    // Now treasures shows 1/3, traps still 0/3
    expect(screen.getByText('1/3')).toBeInTheDocument();
    expect(screen.getByText('0/3')).toBeInTheDocument();
  });

  it('should display correct heist number', () => {
    render(
      <VaultAlarmTracker vaultsOpened={1} alarmsTriggered={1} currentHeist={3} />
    );

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should show all icons', () => {
    const { container } = render(
      <VaultAlarmTracker vaultsOpened={2} alarmsTriggered={1} currentHeist={1} />
    );

    // Should have 6 total icons (3 treasure + 3 trap)
    const svgIcons = container.querySelectorAll('svg');
    expect(svgIcons).toHaveLength(6);
  });

  it('should have progress bars', () => {
    const { container } = render(
      <VaultAlarmTracker vaultsOpened={1} alarmsTriggered={2} currentHeist={1} />
    );

    // Progress bars have bg-gray-700
    const progressBars = container.querySelectorAll('.bg-gray-700.rounded-full');
    expect(progressBars).toHaveLength(2);
  });
});
