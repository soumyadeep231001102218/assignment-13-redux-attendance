import { pushLog } from '../slices/monitorSlice';

export const monitorMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  if (action?.type && !action.type.startsWith('monitor/')) {
    store.dispatch(
      pushLog({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: action.type,
        timestamp: new Date().toLocaleTimeString(),
        isError: Boolean(action.error),
      })
    );
  }
  return result;
};
