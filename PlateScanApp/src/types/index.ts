/**
 * Type definitions for PlateScanApp
 */

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface PlateDetection {
  text: string;
  confidence: number;
  bbox: BoundingBox;
}

export interface DetectionResponse {
  success: boolean;
  plates: PlateDetection[];
  message?: string;
  processing_time_ms: number;
}

export interface HealthCheckResponse {
  status: string;
  service: string;
  version: string;
  model: string;
}

export type AppStatus = 'idle' | 'capturing' | 'processing' | 'success' | 'error';

