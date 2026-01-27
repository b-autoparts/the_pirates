import { GameMode } from './game/types';

// Constants
export const VALID_GAME_MODES: GameMode[] = ['basic', 'advanced', 'professional', 'pirate_legend'];
export const MAX_PLAYER_NAME_LENGTH = 20;
export const ROOM_CODE_PATTERN = /^[A-Z0-9]{6}$/;
export const RATE_LIMIT_WINDOW = 1000; // 1 second
export const RATE_LIMIT_MAX = 20; // max events per window

/**
 * Sanitizes and validates player names
 * - Must be a string
 * - Trimmed and limited to MAX_PLAYER_NAME_LENGTH characters
 * - Only allows alphanumeric, spaces, underscores, and hyphens
 * - Returns null if invalid or empty after sanitization
 */
export function sanitizePlayerName(name: unknown): string | null {
  if (typeof name !== 'string') return null;
  const trimmed = name.trim().slice(0, MAX_PLAYER_NAME_LENGTH);
  // Only allow alphanumeric, spaces, and common characters
  const sanitized = trimmed.replace(/[^a-zA-Z0-9 _-]/g, '');
  return sanitized.length > 0 ? sanitized : null;
}

/**
 * Validates room codes
 * - Must be a string
 * - Must be exactly 6 alphanumeric characters
 * - Converts to uppercase
 * - Returns null if invalid
 */
export function validateRoomCode(code: unknown): string | null {
  if (typeof code !== 'string') return null;
  const upper = code.toUpperCase().trim();
  return ROOM_CODE_PATTERN.test(upper) ? upper : null;
}

/**
 * Validates game mode
 * - Must be a string
 * - Must be one of the valid game modes
 * - Returns null if invalid
 */
export function validateGameMode(mode: unknown): GameMode | null {
  if (typeof mode !== 'string') return null;
  return VALID_GAME_MODES.includes(mode as GameMode) ? (mode as GameMode) : null;
}

/**
 * Validates chip IDs
 * - Must be a string
 * - Must be 1-20 characters
 * - Only allows alphanumeric and underscores
 * - Returns null if invalid
 */
export function validateChipId(chipId: unknown): string | null {
  if (typeof chipId !== 'string') return null;
  const trimmed = chipId.trim();
  if (trimmed.length === 0 || trimmed.length > 20) return null;
  // Only allow alphanumeric and underscores
  const pattern = /^[a-zA-Z0-9_]+$/;
  return pattern.test(trimmed) ? trimmed : null;
}

/**
 * Rate limiter for socket connections
 * Tracks request counts per socket ID within a time window
 */
export class RateLimiter {
  private limits = new Map<string, { count: number; resetTime: number }>();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(
    private window: number = RATE_LIMIT_WINDOW,
    private maxRequests: number = RATE_LIMIT_MAX
  ) {}

  /**
   * Check if a request from the given socket ID should be allowed
   * Returns true if allowed, false if rate limit exceeded
   */
  check(socketId: string): boolean {
    const now = Date.now();
    const limit = this.limits.get(socketId);

    if (!limit || now > limit.resetTime) {
      this.limits.set(socketId, { count: 1, resetTime: now + this.window });
      return true;
    }

    if (limit.count >= this.maxRequests) {
      return false;
    }

    limit.count++;
    return true;
  }

  /**
   * Get current count for a socket ID (for testing)
   */
  getCount(socketId: string): number {
    const limit = this.limits.get(socketId);
    return limit ? limit.count : 0;
  }

  /**
   * Clear rate limit for a socket ID
   */
  clear(socketId: string): void {
    this.limits.delete(socketId);
  }

  /**
   * Clear all rate limits
   */
  clearAll(): void {
    this.limits.clear();
  }

  /**
   * Start periodic cleanup of expired entries
   */
  startCleanup(intervalMs: number = 60000): void {
    if (this.cleanupInterval) return;

    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, value] of this.limits) {
        if (now > value.resetTime) {
          this.limits.delete(key);
        }
      }
    }, intervalMs);
    this.cleanupInterval.unref();
  }

  /**
   * Stop periodic cleanup
   */
  stopCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

// Default rate limiter instance
export const rateLimiter = new RateLimiter();
