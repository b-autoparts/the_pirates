import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';

describe('Input', () => {
  const mockOnChange = jest.fn();
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    jest.clearAllMocks();
    user = userEvent.setup();
  });

  describe('component export', () => {
    it('should be a valid React component (function)', () => {
      expect(typeof Input).toBe('function');
    });

    it('should be importable and renderable', () => {
      // This test catches "Component is not a function" errors
      expect(() => render(<Input value="" onChange={mockOnChange} />)).not.toThrow();
    });
  });

  describe('rendering', () => {
    it('should render with value', () => {
      render(<Input value="test" onChange={mockOnChange} />);
      expect(screen.getByRole('textbox')).toHaveValue('test');
    });

    it('should render with placeholder', () => {
      render(<Input value="" onChange={mockOnChange} placeholder="Enter text" />);
      expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
    });

    it('should render as text input', () => {
      render(<Input value="" onChange={mockOnChange} />);
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text');
    });
  });

  describe('interactions', () => {
    it('should call onChange with new value when typing', async () => {
      render(<Input value="" onChange={mockOnChange} />);

      await user.type(screen.getByRole('textbox'), 'a');
      expect(mockOnChange).toHaveBeenCalledWith('a');
    });

    it('should call onChange for each character typed', async () => {
      render(<Input value="" onChange={mockOnChange} />);

      await user.type(screen.getByRole('textbox'), 'abc');
      expect(mockOnChange).toHaveBeenCalledTimes(3);
    });
  });

  describe('maxLength', () => {
    it('should set maxLength attribute when provided', () => {
      render(<Input value="" onChange={mockOnChange} maxLength={10} />);
      expect(screen.getByRole('textbox')).toHaveAttribute('maxLength', '10');
    });

    it('should not set maxLength when not provided', () => {
      render(<Input value="" onChange={mockOnChange} />);
      expect(screen.getByRole('textbox')).not.toHaveAttribute('maxLength');
    });
  });

  describe('autoFocus', () => {
    it('should have autoFocus when prop is true', () => {
      render(<Input value="" onChange={mockOnChange} autoFocus />);
      expect(screen.getByRole('textbox')).toHaveFocus();
    });
  });

  describe('className', () => {
    it('should apply custom className to wrapper', () => {
      const { container } = render(<Input value="" onChange={mockOnChange} className="custom-class" />);
      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('controlled input', () => {
    it('should display the controlled value', () => {
      const { rerender } = render(<Input value="initial" onChange={mockOnChange} />);
      expect(screen.getByRole('textbox')).toHaveValue('initial');

      rerender(<Input value="updated" onChange={mockOnChange} />);
      expect(screen.getByRole('textbox')).toHaveValue('updated');
    });
  });
});
