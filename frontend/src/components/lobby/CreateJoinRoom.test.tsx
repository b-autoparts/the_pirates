import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreateJoinRoom } from './CreateJoinRoom';

describe('CreateJoinRoom', () => {
  const mockOnCreateRoom = jest.fn();
  const mockOnJoinRoom = jest.fn();
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    jest.clearAllMocks();
    user = userEvent.setup();
  });

  describe('initial state (choose mode)', () => {
    it('should show Create Room and Join Room buttons', () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      expect(screen.getByRole('button', { name: /create room/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /join room/i })).toBeInTheDocument();
    });

    it('should not show name input initially', () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      expect(screen.queryByPlaceholderText(/your name/i)).not.toBeInTheDocument();
    });
  });

  describe('create room mode', () => {
    it('should show create form when Create Room is clicked', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /create room/i }));

      expect(screen.getByText('Create a Room')).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/your name/i)).toBeInTheDocument();
    });

    it('should have disabled Create button when name is empty', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /create room/i }));

      // After clicking "Create Room" to enter create mode, there's a new "Create" button
      const createButton = screen.getByRole('button', { name: /^create$/i });
      expect(createButton).toBeDisabled();
    });

    it('should enable Create button when name is entered', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /create room/i }));
      await user.type(screen.getByPlaceholderText(/your name/i), 'TestPlayer');

      const createButton = screen.getByRole('button', { name: /^create$/i });
      expect(createButton).not.toBeDisabled();
    });

    it('should call onCreateRoom with trimmed name', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /create room/i }));
      await user.type(screen.getByPlaceholderText(/your name/i), '  TestPlayer  ');
      await user.click(screen.getByRole('button', { name: /^create$/i }));

      expect(mockOnCreateRoom).toHaveBeenCalledWith('TestPlayer');
    });

    it('should go back to choose mode when Back is clicked', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /create room/i }));
      await user.click(screen.getByRole('button', { name: /back/i }));

      expect(screen.getByRole('button', { name: /create room/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /join room/i })).toBeInTheDocument();
    });
  });

  describe('join room mode', () => {
    it('should show join form when Join Room is clicked', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));

      expect(screen.getByText('Join a Room')).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/your name/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/room code/i)).toBeInTheDocument();
    });

    it('should have disabled Join button when name or code is empty', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));

      const joinButton = screen.getByRole('button', { name: /^join$/i });
      expect(joinButton).toBeDisabled();
    });

    it('should have disabled Join button when code is not 6 characters', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));
      await user.type(screen.getByPlaceholderText(/your name/i), 'TestPlayer');
      await user.type(screen.getByPlaceholderText(/room code/i), 'ABC');

      const joinButton = screen.getByRole('button', { name: /^join$/i });
      expect(joinButton).toBeDisabled();
    });

    it('should enable Join button when name and valid code are entered', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));
      await user.type(screen.getByPlaceholderText(/your name/i), 'TestPlayer');
      await user.type(screen.getByPlaceholderText(/room code/i), 'ABC123');

      const joinButton = screen.getByRole('button', { name: /^join$/i });
      expect(joinButton).not.toBeDisabled();
    });

    it('should call onJoinRoom with uppercase code and trimmed name', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));
      await user.type(screen.getByPlaceholderText(/your name/i), '  TestPlayer  ');
      await user.type(screen.getByPlaceholderText(/room code/i), 'abc123');
      await user.click(screen.getByRole('button', { name: /^join$/i }));

      expect(mockOnJoinRoom).toHaveBeenCalledWith('ABC123', 'TestPlayer');
    });

    it('should convert room code to uppercase as user types', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));
      const codeInput = screen.getByPlaceholderText(/room code/i);
      await user.type(codeInput, 'abc');

      expect(codeInput).toHaveValue('ABC');
    });

    it('should go back to choose mode when Back is clicked', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));
      await user.click(screen.getByRole('button', { name: /back/i }));

      expect(screen.getByRole('button', { name: /create room/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /join room/i })).toBeInTheDocument();
    });
  });

  describe('error display', () => {
    it('should display error message when error prop is provided in create mode', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
          error="Something went wrong"
        />
      );

      await user.click(screen.getByRole('button', { name: /create room/i }));

      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('should display error message when error prop is provided in join mode', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
          error="Room not found"
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));

      expect(screen.getByText('Room not found')).toBeInTheDocument();
    });
  });

  describe('input validation', () => {
    it('should limit name to 20 characters', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /create room/i }));
      const nameInput = screen.getByPlaceholderText(/your name/i);

      expect(nameInput).toHaveAttribute('maxLength', '20');
    });

    it('should limit room code to 6 characters', async () => {
      render(
        <CreateJoinRoom
          onCreateRoom={mockOnCreateRoom}
          onJoinRoom={mockOnJoinRoom}
        />
      );

      await user.click(screen.getByRole('button', { name: /join room/i }));
      const codeInput = screen.getByPlaceholderText(/room code/i);

      expect(codeInput).toHaveAttribute('maxLength', '6');
    });
  });
});
