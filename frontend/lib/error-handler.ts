/**
 * Standardized error handling utilities
 */

export interface AppError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: any;
}

/**
 * Extract error message from various error sources
 */
export function getErrorMessage(error: any): string {
  if (typeof error === 'string') {
    return error;
  }

  if (error?.response?.data?.error) {
    return error.response.data.error;
  }

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.message) {
    return error.message;
  }

  if (error?.error) {
    return error.error;
  }

  return 'An unexpected error occurred';
}

/**
 * Get error status code from axios error
 */
export function getErrorStatusCode(error: any): number | undefined {
  return error?.response?.status;
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: any): boolean {
  return error?.code === 'ERR_NETWORK' || error?.message?.includes('Network Error');
}

/**
 * Check if error is authentication error
 */
export function isAuthError(error: any): boolean {
  const status = getErrorStatusCode(error);
  return status === 401 || status === 403;
}

/**
 * Check if error is validation error
 */
export function isValidationError(error: any): boolean {
  const status = getErrorStatusCode(error);
  return status === 400 || status === 422;
}

/**
 * Check if error is server error
 */
export function isServerError(error: any): boolean {
  const status = getErrorStatusCode(error);
  return Boolean(status && status >= 500);
}

/**
 * Format error for display to user
 */
export function formatErrorForDisplay(error: any): AppError {
  return {
    message: getErrorMessage(error),
    statusCode: getErrorStatusCode(error),
    code: error?.code,
    details: error?.response?.data,
  };
}

/**
 * Create standardized error handler for async operations
 */
export function createErrorHandler<T>(
  setError: (error: string | null) => void,
  setLoading?: (loading: boolean) => void
) {
  return (error: any) => {
    const message = getErrorMessage(error);
    setError(message);
    setLoading?.(false);
    
    // Log error for debugging
    console.error('Operation failed:', error);
    
    // Handle auth errors
    if (isAuthError(error)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  };
}
