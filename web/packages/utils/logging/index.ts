import { APP_CONFIG } from '@coe/config/constants';

// ---------------------------------------------------------------------------
// Log level
// ---------------------------------------------------------------------------

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

// ---------------------------------------------------------------------------
// Logger interface
// ---------------------------------------------------------------------------

export interface Logger {
  debug(message: string, data?: unknown): void;
  info(message: string, data?: unknown): void;
  warn(message: string, data?: unknown): void;
  error(message: string, data?: unknown): void;
}

// ---------------------------------------------------------------------------
// Timestamp formatter
// ---------------------------------------------------------------------------

function timestamp(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Development formatter: [ts] [LEVEL] [MODULE] message data
// ---------------------------------------------------------------------------

function devLog(level: string, module: string, message: string, data?: unknown): void {
  const prefix = `[${timestamp()}] [${level}] [${module}]`;

  const consoleMethod =
    level === 'ERROR'
      ? console.error
      : level === 'WARN'
        ? console.warn
        : level === 'INFO'
          ? console.info
          : console.debug;

  if (data !== undefined) {
    consoleMethod(`${prefix} ${message}`, data);
  } else {
    consoleMethod(`${prefix} ${message}`);
  }
}

// ---------------------------------------------------------------------------
// Production formatter: structured JSON
// ---------------------------------------------------------------------------

interface LogEntry {
  timestamp: string;
  level: string;
  module: string;
  message: string;
  data?: unknown;
}

function prodLog(level: string, module: string, message: string, data?: unknown): void {
  const entry: LogEntry = {
    timestamp: timestamp(),
    level,
    module,
    message,
    ...(data !== undefined ? { data } : {}),
  };

  const consoleMethod =
    level === 'ERROR'
      ? console.error
      : level === 'WARN'
        ? console.warn
        : console.info;

  consoleMethod(JSON.stringify(entry));
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

const isProduction = (): boolean => APP_CONFIG.IS_PRODUCTION;

/**
 * Create a namespaced logger for a given module.
 *
 * In development, messages are printed in a human-readable format:
 *   `[2025-06-15T10:30:00.000Z] [INFO] [auth] User logged in`
 *
 * In production, `debug` is a no-op and all other levels emit JSON:
 *   `{"timestamp":"...","level":"INFO","module":"auth","message":"User logged in"}`
 *
 * @example
 * ```ts
 * import { createLogger } from '@coe/utils/logging';
 *
 * const log = createLogger('UserService');
 * log.info('User fetched', { id: 42 });
 * ```
 */
export function createLogger(module: string): Logger {
  if (isProduction()) {
    return {
      debug: () => {
        /* noop in production */
      },
      info: (message: string, data?: unknown) => prodLog('INFO', module, message, data),
      warn: (message: string, data?: unknown) => prodLog('WARN', module, message, data),
      error: (message: string, data?: unknown) => prodLog('ERROR', module, message, data),
    };
  }

  return {
    debug: (message: string, data?: unknown) => devLog('DEBUG', module, message, data),
    info: (message: string, data?: unknown) => devLog('INFO', module, message, data),
    warn: (message: string, data?: unknown) => devLog('WARN', module, message, data),
    error: (message: string, data?: unknown) => devLog('ERROR', module, message, data),
  };
}