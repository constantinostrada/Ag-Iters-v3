import { NextResponse } from 'next/server';

import { DomainException, NotFoundException, ValidationException } from '@/domain/exceptions/DomainException';

/**
 * apiResponse — Interfaces Helper
 *
 * Centralises JSON response shaping and maps domain exceptions
 * to appropriate HTTP status codes.
 *
 * Interfaces layer — only imports from application/ and framework types.
 */

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export function ok<T>(data: T, status = 200): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json({ success: true, data }, { status });
}

export function created<T>(data: T): NextResponse<ApiSuccessResponse<T>> {
  return ok(data, 201);
}

export function errorResponse(
  message: string,
  code = 'INTERNAL_ERROR',
  status = 500,
): NextResponse<ApiErrorResponse> {
  return NextResponse.json({ success: false, error: { code, message } }, { status });
}

/**
 * Converts a caught error into a structured HTTP response.
 * Maps domain-level exceptions to their HTTP equivalents.
 */
export function handleError(err: unknown): NextResponse<ApiErrorResponse> {
  if (err instanceof NotFoundException) {
    return errorResponse(err.message, err.code, 404);
  }
  if (err instanceof ValidationException) {
    return errorResponse(err.message, err.code, 422);
  }
  if (err instanceof DomainException) {
    return errorResponse(err.message, err.code, 400);
  }
  if (err instanceof Error) {
    return errorResponse(err.message, 'INTERNAL_ERROR', 500);
  }
  return errorResponse('An unexpected error occurred.', 'INTERNAL_ERROR', 500);
}
