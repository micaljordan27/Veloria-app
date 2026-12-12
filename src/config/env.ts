import { Platform } from 'react-native';

function defaultApiOrigin(): string {
  // Android emulator maps 10.0.2.2 -> host localhost; iOS simulator & web use 127.0.0.1
  return Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://127.0.0.1:3000';
}

function defaultSocketOrigin(): string {
  return Platform.OS === 'android' ? 'http://10.0.2.2:3007' : 'http://127.0.0.1:3007';
}

export const mobileEnv = {
  get apiUrl(): string {
    return (process.env.EXPO_PUBLIC_API_URL?.trim() || defaultApiOrigin()).replace(/\/+$/, '');
  },
  get socketUrl(): string {
    return (process.env.EXPO_PUBLIC_SOCKET_URL?.trim() || defaultSocketOrigin()).replace(/\/+$/, '');
  },
} as const;
