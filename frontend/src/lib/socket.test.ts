// Mock socket.io-client before any imports
const mockSocket = {
  connected: false,
  connect: jest.fn(),
  disconnect: jest.fn(),
};

jest.mock('socket.io-client', () => ({
  io: jest.fn(() => mockSocket),
}));

describe('socket', () => {
  beforeEach(() => {
    jest.resetModules();
    mockSocket.connected = false;
    mockSocket.connect.mockClear();
    mockSocket.disconnect.mockClear();
  });

  describe('getSocket', () => {
    it('should create and return a socket instance', () => {
      const { getSocket } = require('./socket');
      const socket = getSocket();

      expect(socket).toBeDefined();
      expect(socket).toHaveProperty('connect');
      expect(socket).toHaveProperty('disconnect');
    });

    it('should return same socket on multiple calls', () => {
      const { getSocket } = require('./socket');
      const socket1 = getSocket();
      const socket2 = getSocket();

      expect(socket1).toBe(socket2);
    });
  });

  describe('connectSocket', () => {
    it('should connect socket if not connected', () => {
      mockSocket.connected = false;
      const { connectSocket, getSocket } = require('./socket');
      getSocket(); // Initialize
      connectSocket();

      expect(mockSocket.connect).toHaveBeenCalled();
    });

    it('should not connect if already connected', () => {
      mockSocket.connected = true;
      const { connectSocket, getSocket } = require('./socket');
      getSocket(); // Initialize
      connectSocket();

      expect(mockSocket.connect).not.toHaveBeenCalled();
    });
  });

  describe('disconnectSocket', () => {
    it('should disconnect socket if connected', () => {
      mockSocket.connected = true;
      const { disconnectSocket, getSocket } = require('./socket');
      getSocket(); // Initialize
      disconnectSocket();

      expect(mockSocket.disconnect).toHaveBeenCalled();
    });

    it('should not disconnect if not connected', () => {
      mockSocket.connected = false;
      const { disconnectSocket, getSocket } = require('./socket');
      getSocket(); // Initialize
      disconnectSocket();

      expect(mockSocket.disconnect).not.toHaveBeenCalled();
    });
  });
});
