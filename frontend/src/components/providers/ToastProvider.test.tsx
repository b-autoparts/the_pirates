import { render, screen } from '@testing-library/react';
import { ToastProvider } from './ToastProvider';

describe('ToastProvider', () => {
  describe('component export', () => {
    it('should be a valid React component (function)', () => {
      expect(typeof ToastProvider).toBe('function');
    });

    it('should be importable and renderable', () => {
      // This test catches "Component is not a function" errors
      expect(() =>
        render(
          <ToastProvider>
            <div>Child content</div>
          </ToastProvider>
        )
      ).not.toThrow();
    });
  });

  describe('rendering', () => {
    it('should render children', () => {
      render(
        <ToastProvider>
          <div data-testid="child">Child content</div>
        </ToastProvider>
      );

      expect(screen.getByTestId('child')).toBeInTheDocument();
      expect(screen.getByText('Child content')).toBeInTheDocument();
    });

    it('should pass through multiple children', () => {
      render(
        <ToastProvider>
          <div data-testid="first">First</div>
          <div data-testid="second">Second</div>
        </ToastProvider>
      );

      expect(screen.getByTestId('first')).toBeInTheDocument();
      expect(screen.getByTestId('second')).toBeInTheDocument();
    });
  });
});
