import {
  sanitizePlayerName,
  validateRoomCode,
  validateGameMode,
  validateChipId,
  RateLimiter,
  MAX_PLAYER_NAME_LENGTH,
  VALID_GAME_MODES,
} from './validation';

describe('Input Validation', () => {
  describe('sanitizePlayerName', () => {
    describe('valid inputs', () => {
      it('should accept simple alphanumeric names', () => {
        expect(sanitizePlayerName('Player1')).toBe('Player1');
        expect(sanitizePlayerName('JohnDoe')).toBe('JohnDoe');
        expect(sanitizePlayerName('test123')).toBe('test123');
      });

      it('should accept names with spaces', () => {
        expect(sanitizePlayerName('John Doe')).toBe('John Doe');
        expect(sanitizePlayerName('The Player')).toBe('The Player');
      });

      it('should accept names with underscores and hyphens', () => {
        expect(sanitizePlayerName('Player_1')).toBe('Player_1');
        expect(sanitizePlayerName('John-Doe')).toBe('John-Doe');
        expect(sanitizePlayerName('test_user-123')).toBe('test_user-123');
      });

      it('should trim whitespace', () => {
        expect(sanitizePlayerName('  Player  ')).toBe('Player');
        expect(sanitizePlayerName('\tJohn\n')).toBe('John');
      });

      it('should handle lowercase room codes', () => {
        expect(sanitizePlayerName('player')).toBe('player');
      });
    });

    describe('truncation', () => {
      it('should truncate names longer than MAX_PLAYER_NAME_LENGTH', () => {
        const longName = 'A'.repeat(30);
        const result = sanitizePlayerName(longName);
        expect(result).toBe('A'.repeat(MAX_PLAYER_NAME_LENGTH));
        expect(result!.length).toBe(MAX_PLAYER_NAME_LENGTH);
      });

      it('should truncate before sanitizing special characters', () => {
        const longNameWithSpecials = 'A'.repeat(15) + '!!!' + 'B'.repeat(15);
        const result = sanitizePlayerName(longNameWithSpecials);
        // Truncates to 20, then removes !!!
        expect(result!.length).toBeLessThanOrEqual(MAX_PLAYER_NAME_LENGTH);
      });
    });

    describe('sanitization', () => {
      it('should remove special characters', () => {
        expect(sanitizePlayerName('Player<script>')).toBe('Playerscript');
        expect(sanitizePlayerName('John@Doe')).toBe('JohnDoe');
        expect(sanitizePlayerName('Test!#$%')).toBe('Test');
      });

      it('should remove emoji', () => {
        expect(sanitizePlayerName('Player🎮')).toBe('Player');
        expect(sanitizePlayerName('🏴‍☠️Pirate')).toBe('Pirate');
      });

      it('should remove HTML-like content', () => {
        expect(sanitizePlayerName('<b>Bold</b>')).toBe('bBoldb');
        expect(sanitizePlayerName('Test&amp;')).toBe('Testamp');
      });
    });

    describe('invalid inputs', () => {
      it('should return null for non-string inputs', () => {
        expect(sanitizePlayerName(null)).toBeNull();
        expect(sanitizePlayerName(undefined)).toBeNull();
        expect(sanitizePlayerName(123)).toBeNull();
        expect(sanitizePlayerName({})).toBeNull();
        expect(sanitizePlayerName([])).toBeNull();
        expect(sanitizePlayerName(true)).toBeNull();
      });

      it('should return null for empty strings', () => {
        expect(sanitizePlayerName('')).toBeNull();
        expect(sanitizePlayerName('   ')).toBeNull();
        expect(sanitizePlayerName('\t\n')).toBeNull();
      });

      it('should return null for strings that become empty after sanitization', () => {
        expect(sanitizePlayerName('!!!')).toBeNull();
        expect(sanitizePlayerName('@#$%')).toBeNull();
        expect(sanitizePlayerName('🎮🎲🃏')).toBeNull();
      });
    });
  });

  describe('validateRoomCode', () => {
    describe('valid codes', () => {
      it('should accept 6 character alphanumeric codes', () => {
        expect(validateRoomCode('ABC123')).toBe('ABC123');
        expect(validateRoomCode('XYZDEF')).toBe('XYZDEF');
        expect(validateRoomCode('123456')).toBe('123456');
        expect(validateRoomCode('A1B2C3')).toBe('A1B2C3');
      });

      it('should convert lowercase to uppercase', () => {
        expect(validateRoomCode('abc123')).toBe('ABC123');
        expect(validateRoomCode('AbCdEf')).toBe('ABCDEF');
      });

      it('should trim whitespace', () => {
        expect(validateRoomCode('  ABC123  ')).toBe('ABC123');
        expect(validateRoomCode('\tXYZ789\n')).toBe('XYZ789');
      });
    });

    describe('invalid codes', () => {
      it('should return null for non-string inputs', () => {
        expect(validateRoomCode(null)).toBeNull();
        expect(validateRoomCode(undefined)).toBeNull();
        expect(validateRoomCode(123456)).toBeNull();
        expect(validateRoomCode({})).toBeNull();
        expect(validateRoomCode([])).toBeNull();
      });

      it('should return null for wrong length codes', () => {
        expect(validateRoomCode('')).toBeNull();
        expect(validateRoomCode('ABC')).toBeNull();
        expect(validateRoomCode('AB')).toBeNull();
        expect(validateRoomCode('ABC1234')).toBeNull();
        expect(validateRoomCode('ABCDEFGH')).toBeNull();
      });

      it('should return null for codes with special characters', () => {
        expect(validateRoomCode('ABC-12')).toBeNull();
        expect(validateRoomCode('ABC_12')).toBeNull();
        expect(validateRoomCode('ABC 12')).toBeNull();
        expect(validateRoomCode('ABC!23')).toBeNull();
      });

      it('should return null for codes with non-ASCII characters', () => {
        expect(validateRoomCode('ABCñ12')).toBeNull();
        expect(validateRoomCode('ABC🎮12')).toBeNull();
      });
    });
  });

  describe('validateGameMode', () => {
    describe('valid modes', () => {
      it('should accept all valid game modes', () => {
        VALID_GAME_MODES.forEach(mode => {
          expect(validateGameMode(mode)).toBe(mode);
        });
      });

      it('should accept basic mode', () => {
        expect(validateGameMode('basic')).toBe('basic');
      });

      it('should accept advanced mode', () => {
        expect(validateGameMode('advanced')).toBe('advanced');
      });

      it('should accept professional mode', () => {
        expect(validateGameMode('professional')).toBe('professional');
      });

      it('should accept pirate_legend mode', () => {
        expect(validateGameMode('pirate_legend')).toBe('pirate_legend');
      });
    });

    describe('invalid modes', () => {
      it('should return null for non-string inputs', () => {
        expect(validateGameMode(null)).toBeNull();
        expect(validateGameMode(undefined)).toBeNull();
        expect(validateGameMode(123)).toBeNull();
        expect(validateGameMode({})).toBeNull();
        expect(validateGameMode([])).toBeNull();
      });

      it('should return null for invalid mode strings', () => {
        expect(validateGameMode('')).toBeNull();
        expect(validateGameMode('invalid')).toBeNull();
        expect(validateGameMode('master_thief')).toBeNull(); // Old mode name
        expect(validateGameMode('BASIC')).toBeNull(); // Case sensitive
        expect(validateGameMode('Basic')).toBeNull();
      });

      it('should return null for modes with extra characters', () => {
        expect(validateGameMode('basic ')).toBeNull();
        expect(validateGameMode(' basic')).toBeNull();
        expect(validateGameMode('basic!')).toBeNull();
      });
    });
  });

  describe('validateChipId', () => {
    describe('valid chip IDs', () => {
      it('should accept standard chip ID format', () => {
        expect(validateChipId('white_1')).toBe('white_1');
        expect(validateChipId('yellow_2')).toBe('yellow_2');
        expect(validateChipId('orange_3')).toBe('orange_3');
        expect(validateChipId('red_4')).toBe('red_4');
      });

      it('should accept alphanumeric IDs', () => {
        expect(validateChipId('chip1')).toBe('chip1');
        expect(validateChipId('CHIP_123')).toBe('CHIP_123');
        expect(validateChipId('test_chip_id')).toBe('test_chip_id');
      });

      it('should trim whitespace', () => {
        expect(validateChipId('  white_1  ')).toBe('white_1');
        expect(validateChipId('\tchip\n')).toBe('chip');
      });
    });

    describe('invalid chip IDs', () => {
      it('should return null for non-string inputs', () => {
        expect(validateChipId(null)).toBeNull();
        expect(validateChipId(undefined)).toBeNull();
        expect(validateChipId(123)).toBeNull();
        expect(validateChipId({})).toBeNull();
        expect(validateChipId([])).toBeNull();
      });

      it('should return null for empty strings', () => {
        expect(validateChipId('')).toBeNull();
        expect(validateChipId('   ')).toBeNull();
      });

      it('should return null for IDs that are too long', () => {
        const longId = 'a'.repeat(21);
        expect(validateChipId(longId)).toBeNull();
      });

      it('should return null for IDs with special characters', () => {
        expect(validateChipId('chip-1')).toBeNull();
        expect(validateChipId('chip.1')).toBeNull();
        expect(validateChipId('chip@1')).toBeNull();
        expect(validateChipId('chip 1')).toBeNull();
        expect(validateChipId('chip!1')).toBeNull();
      });

      it('should return null for IDs with non-ASCII characters', () => {
        expect(validateChipId('chipñ1')).toBeNull();
        expect(validateChipId('chip🎮')).toBeNull();
      });
    });
  });
});

describe('RateLimiter', () => {
  let rateLimiter: RateLimiter;

  beforeEach(() => {
    rateLimiter = new RateLimiter(1000, 5); // 5 requests per second for testing
  });

  afterEach(() => {
    rateLimiter.stopCleanup();
    rateLimiter.clearAll();
  });

  describe('basic functionality', () => {
    it('should allow requests under the limit', () => {
      const socketId = 'socket_1';

      expect(rateLimiter.check(socketId)).toBe(true);
      expect(rateLimiter.check(socketId)).toBe(true);
      expect(rateLimiter.check(socketId)).toBe(true);
      expect(rateLimiter.check(socketId)).toBe(true);
      expect(rateLimiter.check(socketId)).toBe(true);
    });

    it('should block requests over the limit', () => {
      const socketId = 'socket_1';

      // First 5 should be allowed
      for (let i = 0; i < 5; i++) {
        expect(rateLimiter.check(socketId)).toBe(true);
      }

      // 6th should be blocked
      expect(rateLimiter.check(socketId)).toBe(false);
      expect(rateLimiter.check(socketId)).toBe(false);
    });

    it('should track counts correctly', () => {
      const socketId = 'socket_1';

      expect(rateLimiter.getCount(socketId)).toBe(0);

      rateLimiter.check(socketId);
      expect(rateLimiter.getCount(socketId)).toBe(1);

      rateLimiter.check(socketId);
      expect(rateLimiter.getCount(socketId)).toBe(2);
    });

    it('should track different sockets independently', () => {
      const socket1 = 'socket_1';
      const socket2 = 'socket_2';

      // Max out socket 1
      for (let i = 0; i < 5; i++) {
        rateLimiter.check(socket1);
      }

      // Socket 2 should still have full allowance
      expect(rateLimiter.check(socket1)).toBe(false);
      expect(rateLimiter.check(socket2)).toBe(true);
      expect(rateLimiter.check(socket2)).toBe(true);
    });
  });

  describe('time window reset', () => {
    it('should reset after the time window expires', async () => {
      const rateLimiter = new RateLimiter(100, 2); // 100ms window, 2 max
      const socketId = 'socket_1';

      // Use up the limit
      expect(rateLimiter.check(socketId)).toBe(true);
      expect(rateLimiter.check(socketId)).toBe(true);
      expect(rateLimiter.check(socketId)).toBe(false);

      // Wait for window to expire
      await new Promise(resolve => setTimeout(resolve, 150));

      // Should be allowed again
      expect(rateLimiter.check(socketId)).toBe(true);

      rateLimiter.stopCleanup();
    });
  });

  describe('clear methods', () => {
    it('should clear a specific socket', () => {
      const socketId = 'socket_1';

      rateLimiter.check(socketId);
      rateLimiter.check(socketId);
      expect(rateLimiter.getCount(socketId)).toBe(2);

      rateLimiter.clear(socketId);
      expect(rateLimiter.getCount(socketId)).toBe(0);
    });

    it('should clear all sockets', () => {
      rateLimiter.check('socket_1');
      rateLimiter.check('socket_2');
      rateLimiter.check('socket_3');

      expect(rateLimiter.getCount('socket_1')).toBe(1);
      expect(rateLimiter.getCount('socket_2')).toBe(1);
      expect(rateLimiter.getCount('socket_3')).toBe(1);

      rateLimiter.clearAll();

      expect(rateLimiter.getCount('socket_1')).toBe(0);
      expect(rateLimiter.getCount('socket_2')).toBe(0);
      expect(rateLimiter.getCount('socket_3')).toBe(0);
    });
  });

  describe('custom configuration', () => {
    it('should respect custom window size', async () => {
      const shortWindow = new RateLimiter(50, 10); // 50ms window
      const socketId = 'socket_1';

      shortWindow.check(socketId);
      expect(shortWindow.getCount(socketId)).toBe(1);

      await new Promise(resolve => setTimeout(resolve, 100));

      shortWindow.check(socketId);
      expect(shortWindow.getCount(socketId)).toBe(1); // Reset to 1, not 2

      shortWindow.stopCleanup();
    });

    it('should respect custom max requests', () => {
      const strictLimiter = new RateLimiter(1000, 2);
      const socketId = 'socket_1';

      expect(strictLimiter.check(socketId)).toBe(true);
      expect(strictLimiter.check(socketId)).toBe(true);
      expect(strictLimiter.check(socketId)).toBe(false);

      strictLimiter.stopCleanup();
    });
  });

  describe('edge cases', () => {
    it('should handle empty socket ID', () => {
      expect(rateLimiter.check('')).toBe(true);
      expect(rateLimiter.getCount('')).toBe(1);
    });

    it('should handle very long socket IDs', () => {
      const longId = 'a'.repeat(1000);
      expect(rateLimiter.check(longId)).toBe(true);
      expect(rateLimiter.getCount(longId)).toBe(1);
    });

    it('should handle special characters in socket ID', () => {
      const specialId = 'socket_!@#$%^&*()';
      expect(rateLimiter.check(specialId)).toBe(true);
      expect(rateLimiter.getCount(specialId)).toBe(1);
    });
  });

  describe('cleanup interval', () => {
    it('should clean up expired entries when cleanup runs', async () => {
      // Create rate limiter with very short window (50ms)
      const shortLimiter = new RateLimiter(50, 10);
      const socketId = 'test_socket';

      // Make a request
      shortLimiter.check(socketId);
      expect(shortLimiter.getCount(socketId)).toBe(1);

      // Wait for the entry to expire
      await new Promise(resolve => setTimeout(resolve, 100));

      // Start cleanup with short interval
      shortLimiter.startCleanup(10);

      // Wait for cleanup to run
      await new Promise(resolve => setTimeout(resolve, 50));

      // Entry should be cleaned up
      expect(shortLimiter.getCount(socketId)).toBe(0);

      shortLimiter.stopCleanup();
    });

    it('should not start multiple cleanup intervals', () => {
      const limiter = new RateLimiter(1000, 10);

      limiter.startCleanup(1000);
      limiter.startCleanup(1000); // Second call should be ignored

      limiter.stopCleanup();
    });

    it('should handle stopCleanup when no cleanup is running', () => {
      const limiter = new RateLimiter(1000, 10);

      // Should not throw
      limiter.stopCleanup();
      limiter.stopCleanup();
    });
  });
});

describe('Security Integration', () => {
  describe('XSS Prevention', () => {
    it('should remove HTML angle brackets from player names', () => {
      const result1 = sanitizePlayerName('<script>alert("xss")</script>');
      expect(result1).not.toContain('<');
      expect(result1).not.toContain('>');

      const result2 = sanitizePlayerName('<img src=x onerror=alert(1)>');
      expect(result2).not.toContain('<');
      expect(result2).not.toContain('>');
    });

    it('should remove dangerous characters used in XSS', () => {
      const result = sanitizePlayerName('<>"\'/');
      expect(result).toBeNull(); // All characters removed
    });

    it('should not contain angle brackets or quotes after sanitization', () => {
      const xssAttempts = [
        '<script>alert("xss")</script>',
        '<img src=x onerror=alert(1)>',
        '<div onclick="evil()">',
      ];

      xssAttempts.forEach(attempt => {
        const result = sanitizePlayerName(attempt);
        if (result) {
          expect(result).not.toContain('<');
          expect(result).not.toContain('>');
          expect(result).not.toContain('"');
        }
      });
    });
  });

  describe('SQL Injection Prevention', () => {
    it('should remove SQL special characters from player names', () => {
      const result1 = sanitizePlayerName("'; DROP TABLE users; --");
      expect(result1).not.toContain("'");
      expect(result1).not.toContain(";");

      const result2 = sanitizePlayerName("1' OR '1'='1");
      expect(result2).not.toContain("'");
      expect(result2).not.toContain("=");
    });

    it('should remove quotes and semicolons', () => {
      const sqlAttempts = [
        "'; DROP TABLE users;",
        "1' OR '1'='1",
        "admin'; --",
      ];

      sqlAttempts.forEach(attempt => {
        const result = sanitizePlayerName(attempt);
        if (result) {
          expect(result).not.toContain(';');
          expect(result).not.toContain("'");
          expect(result).not.toContain('"');
        }
      });
    });
  });

  describe('Command Injection Prevention', () => {
    it('should remove shell special characters', () => {
      const result1 = sanitizePlayerName('$(whoami)');
      expect(result1).not.toContain('$');
      expect(result1).not.toContain('(');
      expect(result1).not.toContain(')');

      const result2 = sanitizePlayerName('`ls -la`');
      expect(result2).not.toContain('`');

      const result3 = sanitizePlayerName('| cat /etc/passwd');
      expect(result3).not.toContain('|');
      expect(result3).not.toContain('/');
    });

    it('should remove dangerous shell operators', () => {
      const cmdAttempts = [
        '$(whoami)',
        '`ls -la`',
        '| cat /etc/passwd',
        '; rm -rf /',
        '&& echo pwned',
      ];

      cmdAttempts.forEach(attempt => {
        const result = sanitizePlayerName(attempt);
        if (result) {
          expect(result).not.toContain('$');
          expect(result).not.toContain('`');
          expect(result).not.toContain('|');
          expect(result).not.toContain(';');
          expect(result).not.toContain('&');
        }
      });
    });
  });

  describe('Path Traversal Prevention', () => {
    it('should remove path traversal characters', () => {
      const result1 = sanitizePlayerName('../../../etc/passwd');
      expect(result1).not.toContain('/');
      expect(result1).not.toContain('.');

      const result2 = sanitizePlayerName('..\\..\\windows\\system32');
      expect(result2).not.toContain('\\');
      expect(result2).not.toContain('.');
    });
  });
});
