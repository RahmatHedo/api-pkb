import { Platform } from 'react-native';

// Android emulator uses 10.0.2.2 to reach host machine localhost.
// For a physical device, replace with your machine LAN IP, e.g. http://192.168.1.5:3001
const HOST = Platform.OS === 'android' ? 'http://10.0.2.2:3001' : 'http://localhost:3001';

export const API_BASE = HOST;
