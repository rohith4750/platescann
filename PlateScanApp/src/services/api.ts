/**
 * API Service for PlateScanner Backend
 */

import {DetectionResponse, HealthCheckResponse} from '../types';

// Update this to your backend server IP/URL
// For Android Emulator, use 10.0.2.2 instead of localhost
// For iOS Simulator, use localhost
// For physical devices, use your computer's local IP address
const API_BASE_URL = 'http://192.168.29.9:8000';

class PlateApiService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Set the base URL for the API
   */
  setBaseUrl(url: string): void {
    this.baseUrl = url;
  }

  /**
   * Check if the backend server is online
   */
  async healthCheck(): Promise<HealthCheckResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      throw new Error(`Failed to connect to server: ${error}`);
    }
  }

  /**
   * Detect license plates in an image
   * @param base64Image - Base64 encoded image string
   */
  async detectPlates(base64Image: string): Promise<DetectionResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: base64Image,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Detection failed: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      throw new Error(`Detection error: ${error}`);
    }
  }

  /**
   * Detect plates in multiple images
   * @param base64Images - Array of base64 encoded image strings
   */
  async detectBatch(
    base64Images: string[],
  ): Promise<{results: DetectionResponse[]}> {
    try {
      const response = await fetch(`${this.baseUrl}/detect-batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(base64Images),
      });

      if (!response.ok) {
        throw new Error(`Batch detection failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      throw new Error(`Batch detection error: ${error}`);
    }
  }
}

// Export singleton instance
export const plateApi = new PlateApiService();
export default plateApi;

