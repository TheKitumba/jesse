/* eslint-disable no-console */

/**
 * Dev-only logger. Nothing is printed in release builds, so request data never ends up in device logs.
 */
export const logger = {
    debug: (...args: unknown[]) => {
        if (__DEV__) console.log(...args);
    },
    warn: (...args: unknown[]) => {
        if (__DEV__) console.warn(...args);
    },
    error: (...args: unknown[]) => {
        if (__DEV__) console.error(...args);
    },
};
