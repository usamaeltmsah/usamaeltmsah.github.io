/** GoatCounter site code (the part before .goatcounter.com). Empty turns analytics off. */
export const GOATCOUNTER_CODE = 'usamaeltmsah';

const CODE = /^[a-z0-9][a-z0-9-]{0,48}[a-z0-9]$/;

/** The count endpoint for a GoatCounter code, or undefined when the code is empty. */
export function goatCounterEndpoint(code: string): string | undefined {
  if (code === '') return undefined;
  if (!CODE.test(code)) throw new Error(`Invalid GoatCounter code "${code}": use lowercase letters, digits and dashes`);
  return `https://${code}.goatcounter.com/count`;
}
