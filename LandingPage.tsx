// API Client for VoxAI Assistant Frontend
import { ActionPayload } from '../types';

// Dynamic API Base URL from environment variable or default to relative path
const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (envUrl && typeof envUrl === 'string') {
    return envUrl.replace(/\/+$/, '');
  }
  return '';
};

export interface AssistantApiResponse {
  text: string;
  action?: ActionPayload;
  engine?: string;
  error?: string;
}

/**
 * Send user message to backend assistant API (/api/assistant)
 */
export async function sendAssistantMessage(message: string): Promise<AssistantApiResponse> {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/assistant`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ message: message.trim() })
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status} ${response.statusText}`;
      try {
        const errJson = await response.json();
        if (errJson?.error) {
          errorMessage = errJson.error;
        }
      } catch (_) {
        // ignore parse error
      }
      throw new Error(errorMessage);
    }

    const data: AssistantApiResponse = await response.json();
    return data;
  } catch (err: any) {
    console.error(`[VoxAI API Error] Request to ${endpoint} failed:`, err?.message || err);
    throw err;
  }
}

/**
 * Check backend health status (/api/health)
 */
export async function checkBackendHealth(): Promise<{ ok: boolean; data?: any }> {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/health`;

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    if (response.ok) {
      const data = await response.json();
      return { ok: true, data };
    }
    return { ok: false };
  } catch (err) {
    console.warn(`[VoxAI API Health Check] Could not reach ${endpoint}:`, err);
    return { ok: false };
  }
}
