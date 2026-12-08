import { fetch } from 'expo/fetch';
import { File } from 'expo-file-system';

import {
  ApiResponse,
  BackendOcrResult,
  OcrResponse,
} from '../types/api';

import { getApiBaseUrl } from './api';

function getApiError(
  error: ApiResponse<BackendOcrResult>['error'],
  fallback: string,
): string {
  if (typeof error === 'string') {
    return error;
  }

  return error?.message ?? fallback;
}

export async function extractTextFromImage(
  imageUri: string,
  isStudyTrial = false,
  retry = false,
): Promise<OcrResponse> {
  try {
    const formData = new FormData();

    formData.append(
      'image',
      new File(imageUri),
      'claim.jpg',
    );

    const response = await fetch(
      `${getApiBaseUrl()}/api/ocr`,
      {
        method: 'POST',
        body: formData,
        headers: { 'X-FactTrace-Mode': isStudyTrial ? 'study' : 'normal', 'X-FactTrace-OCR-Retry': retry ? '1' : '0' },
      },
    );

    let envelope: ApiResponse<BackendOcrResult>;

    try {
      envelope =
        (await response.json()) as ApiResponse<BackendOcrResult>;
    } catch {
      return {
        success: false,
        error: 'FactTrace could not read the photo. Try again.',
      };
    }

    if (!response.ok || !envelope.success || !envelope.data) {
      return {
        success: false,
        error: getApiError(
          envelope.error,
          'FactTrace could not read the photo. Try again.',
        ),
      };
    }

    const ocrResult = envelope.data;

    if (
      !ocrResult.success ||
      ocrResult.error === 'NO_TEXT' ||
      ocrResult.error === 'OCR_FAILED' ||
      !ocrResult.text.trim()
    ) {
      return {
        success: false,
        data: { extractedText: ocrResult.text ?? '', confidence: ocrResult.confidence, engine: ocrResult.engine, ocrError: ocrResult.error },
        error:
          ocrResult.error === 'NO_TEXT'
            ? 'No readable text was detected in the image.'
            : 'FactTrace could not extract text from this image.',
      };
    }

    return {
      success: true,
      data: {
        extractedText: ocrResult.text,
        confidence: ocrResult.confidence,
        engine: ocrResult.engine,
        ocrError: ocrResult.error,
      },
    };
  } catch (error) {
    console.warn("Text reading request failed", error);
    return {
      success: false,
      error:
        "Can't reach the FactTrace server. Check the Wi-Fi and try again.",
    };
  }
}