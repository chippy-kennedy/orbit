import { Platform } from 'react-native';

// Use localhost for iOS simulator, 10.0.2.2 for Android emulator, or local IP for Expo Go
export const API_BASE_URL = Platform.select({
  //android: 'http://10.0.2.2:3000/v1',
  android: 'http://192.168.5.92:3000/v1',
  ios: 'http://localhost:3000/v1',
  default: 'http://192.168.5.92:3000/v1' // Replace XXX with your local IP address
});


export interface User {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  phone_hash: string;
  insta_connected: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth endpoints
  async startPhoneVerification(phoneNumber: string) {
    return this.request('/auth/phone/start', {
      method: 'POST',
      body: JSON.stringify({ phone_number: phoneNumber }),
    });
  }

  async verifyPhone(phoneNumber: string, code: string): Promise<AuthResponse> {
    return this.request('/auth/phone/verify', {
      method: 'POST',
      body: JSON.stringify({ phone_number: phoneNumber, code }),
    });
  }

  // Feed endpoint
  async getFeed(cursor?: string, limit = 20) {
    const params = new URLSearchParams();
    if (cursor) params.append('cursor', cursor);
    params.append('limit', limit.toString());
    
    return this.request(`/feed?${params}`);
  }

  // Instagram endpoints
  async connectInstagram(code: string) {
    return this.request('/instagram/exchange', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }
  
  async disconnectInstagram() {
    return this.request('/instagram/disconnect', {
      method: 'POST',
    });
  }
  
  async syncInstagram() {
    return this.request('/instagram/sync', {
      method: 'POST',
    });
  }

  // Contact Management endpoints
  async uploadContacts(hashes: string[]) {
    return this.request('/contacts/match', {
      method: 'POST',
      body: JSON.stringify({ hashes }),
    });
  }
  
  async getMutualContacts() {
    return this.request('/contacts/mutual');
  }
  
  
}

export const api = new ApiClient();