import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastContainer } from './Toast';
import { useToastStore, toast } from '@/stores/toastStore';

describe('Toast', () => {
  beforeEach(() => {
    // Reset the store before each test
    useToastStore.setState({ toasts: [] });
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('ToastContainer', () => {
    it('should be a valid React component', () => {
      expect(typeof ToastContainer).toBe('function');
    });

    it('should render nothing when there are no toasts', () => {
      const { container } = render(<ToastContainer />);
      expect(container.firstChild).toBeNull();
    });

    it('should render toasts when added to store', () => {
      render(<ToastContainer />);

      act(() => {
        toast.success('Test message');
      });

      expect(screen.getByText('Test message')).toBeInTheDocument();
    });

    it('should render success toast with correct styling', () => {
      render(<ToastContainer />);

      act(() => {
        toast.success('Success!');
      });

      const alert = screen.getByRole('alert');
      expect(alert).toHaveClass('bg-green-600');
    });

    it('should render error toast with correct styling', () => {
      render(<ToastContainer />);

      act(() => {
        toast.error('Error!');
      });

      const alert = screen.getByRole('alert');
      expect(alert).toHaveClass('bg-red-600');
    });

    it('should render warning toast with correct styling', () => {
      render(<ToastContainer />);

      act(() => {
        toast.warning('Warning!');
      });

      const alert = screen.getByRole('alert');
      expect(alert).toHaveClass('bg-yellow-600');
    });

    it('should render info toast with correct styling', () => {
      render(<ToastContainer />);

      act(() => {
        toast.info('Info!');
      });

      const alert = screen.getByRole('alert');
      expect(alert).toHaveClass('bg-blue-600');
    });

    it('should render multiple toasts', () => {
      render(<ToastContainer />);

      act(() => {
        toast.success('First');
        toast.error('Second');
      });

      expect(screen.getByText('First')).toBeInTheDocument();
      expect(screen.getByText('Second')).toBeInTheDocument();
    });

    it('should auto-dismiss toast after duration', () => {
      render(<ToastContainer />);

      act(() => {
        toast.success('Auto dismiss', 1000);
      });

      expect(screen.getByText('Auto dismiss')).toBeInTheDocument();

      // Fast-forward past the duration (triggers exit state)
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      // Fast-forward past the exit animation (200ms)
      act(() => {
        jest.advanceTimersByTime(250);
      });

      expect(screen.queryByText('Auto dismiss')).not.toBeInTheDocument();
    });

    it('should dismiss toast when dismiss button is clicked', async () => {
      jest.useRealTimers();
      const user = userEvent.setup();
      render(<ToastContainer />);

      act(() => {
        toast.success('Dismissable');
      });

      expect(screen.getByText('Dismissable')).toBeInTheDocument();

      const dismissButton = screen.getByLabelText('Dismiss');
      await user.click(dismissButton);

      // Wait for exit animation
      await new Promise((resolve) => setTimeout(resolve, 300));

      expect(screen.queryByText('Dismissable')).not.toBeInTheDocument();
    });
  });

  describe('toast helpers', () => {
    it('should add success toast via helper', () => {
      toast.success('Success message');
      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0].type).toBe('success');
      expect(state.toasts[0].message).toBe('Success message');
    });

    it('should add error toast via helper', () => {
      toast.error('Error message');
      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0].type).toBe('error');
    });

    it('should add warning toast via helper', () => {
      toast.warning('Warning message');
      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0].type).toBe('warning');
    });

    it('should add info toast via helper', () => {
      toast.info('Info message');
      const state = useToastStore.getState();
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0].type).toBe('info');
    });

    it('should use custom duration when provided', () => {
      toast.success('Custom duration', 5000);
      const state = useToastStore.getState();
      expect(state.toasts[0].duration).toBe(5000);
    });

    it('should use default duration when not provided', () => {
      toast.success('Default duration');
      const state = useToastStore.getState();
      expect(state.toasts[0].duration).toBe(4000);
    });
  });
});
