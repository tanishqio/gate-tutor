import { useSyncExternalStore } from 'react';

import { getCallState, onCallChange } from './call';

/** The current call, for any screen that shows it. */
export function useCall() {
  return useSyncExternalStore(onCallChange, getCallState, getCallState);
}
