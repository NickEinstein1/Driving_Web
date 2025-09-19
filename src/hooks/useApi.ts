'use client';

import { useState, useCallback } from 'react';
import { ApiResponse } from '@/types/database';

interface UseApiOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
}

interface UseApiReturn<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  execute: (url: string, options?: RequestInit) => Promise<T | null>;
  get: (url: string) => Promise<T | null>;
  post: (url: string, data?: any) => Promise<T | null>;
  put: (url: string, data?: any) => Promise<T | null>;
  delete: (url: string) => Promise<T | null>;
  reset: () => void;
}

export function useApi<T = any>(options: UseApiOptions = {}): UseApiReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (url: string, requestOptions: RequestInit = {}): Promise<T | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...requestOptions.headers,
        },
        ...requestOptions,
      });

      const result: ApiResponse<T> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'An error occurred');
      }

      setData(result.data || null);
      
      if (options.onSuccess) {
        options.onSuccess(result.data);
      }

      if (options.showSuccessToast && result.message) {
        // You can integrate with a toast library here
        console.log('Success:', result.message);
      }

      return result.data || null;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      
      if (options.onError) {
        options.onError(errorMessage);
      }

      if (options.showErrorToast) {
        // You can integrate with a toast library here
        console.error('Error:', errorMessage);
      }

      return null;
    } finally {
      setLoading(false);
    }
  }, [options]);

  const get = useCallback((url: string) => {
    return execute(url, { method: 'GET' });
  }, [execute]);

  const post = useCallback((url: string, data?: any) => {
    return execute(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }, [execute]);

  const put = useCallback((url: string, data?: any) => {
    return execute(url, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }, [execute]);

  const deleteRequest = useCallback((url: string) => {
    return execute(url, { method: 'DELETE' });
  }, [execute]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    get,
    post,
    put,
    delete: deleteRequest,
    reset,
  };
}

// Hook for paginated data
interface UsePaginatedApiOptions extends UseApiOptions {
  initialPage?: number;
  initialLimit?: number;
}

interface PaginatedData<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface UsePaginatedApiReturn<T> extends Omit<UseApiReturn<PaginatedData<T>>, 'data'> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  refresh: () => void;
}

export function usePaginatedApi<T = any>(
  baseUrl: string,
  options: UsePaginatedApiOptions = {}
): UsePaginatedApiReturn<T> {
  const { initialPage = 1, initialLimit = 10, ...apiOptions } = options;
  const [page, setPageState] = useState(initialPage);
  const [limit, setLimitState] = useState(initialLimit);
  
  const api = useApi<PaginatedData<T>>(apiOptions);

  const buildUrl = useCallback((currentPage: number, currentLimit: number) => {
    const params = new URLSearchParams({
      page: currentPage.toString(),
      limit: currentLimit.toString(),
    });
    return `${baseUrl}?${params.toString()}`;
  }, [baseUrl]);

  const fetchData = useCallback(async (currentPage: number, currentLimit: number) => {
    const url = buildUrl(currentPage, currentLimit);
    return api.get(url);
  }, [api, buildUrl]);

  const setPage = useCallback((newPage: number) => {
    setPageState(newPage);
    fetchData(newPage, limit);
  }, [fetchData, limit]);

  const setLimit = useCallback((newLimit: number) => {
    setLimitState(newLimit);
    setPageState(1); // Reset to first page when changing limit
    fetchData(1, newLimit);
  }, [fetchData]);

  const refresh = useCallback(() => {
    fetchData(page, limit);
  }, [fetchData, page, limit]);

  return {
    items: api.data?.items || [],
    pagination: api.data?.pagination || null,
    loading: api.loading,
    error: api.error,
    execute: api.execute,
    get: api.get,
    post: api.post,
    put: api.put,
    delete: api.delete,
    reset: api.reset,
    setPage,
    setLimit,
    refresh,
  };
}

// Hook for CRUD operations
interface UseCrudOptions extends UseApiOptions {
  resourceName?: string;
}

interface UseCrudReturn<T> {
  items: T[];
  loading: boolean;
  error: string | null;
  create: (data: Partial<T>) => Promise<T | null>;
  update: (id: string, data: Partial<T>) => Promise<T | null>;
  delete: (id: string) => Promise<boolean>;
  bulkDelete: (ids: string[]) => Promise<boolean>;
  fetchAll: () => Promise<T[] | null>;
  fetchById: (id: string) => Promise<T | null>;
  refresh: () => void;
}

export function useCrud<T = any>(
  baseUrl: string,
  options: UseCrudOptions = {}
): UseCrudReturn<T> {
  const [items, setItems] = useState<T[]>([]);
  const api = useApi<T[]>(options);

  const create = useCallback(async (data: Partial<T>): Promise<T | null> => {
    const result = await api.post(baseUrl, data);
    if (result) {
      // Refresh the list after creating
      fetchAll();
    }
    return result;
  }, [api, baseUrl]);

  const update = useCallback(async (id: string, data: Partial<T>): Promise<T | null> => {
    const result = await api.put(`${baseUrl}/${id}`, data);
    if (result) {
      // Update the item in the local state
      setItems(prev => prev.map(item => 
        (item as any).id === id ? { ...item, ...result } : item
      ));
    }
    return result;
  }, [api, baseUrl]);

  const deleteItem = useCallback(async (id: string): Promise<boolean> => {
    const result = await api.delete(`${baseUrl}/${id}`);
    if (result !== null) {
      // Remove the item from local state
      setItems(prev => prev.filter(item => (item as any).id !== id));
      return true;
    }
    return false;
  }, [api, baseUrl]);

  const bulkDelete = useCallback(async (ids: string[]): Promise<boolean> => {
    const result = await api.delete(baseUrl, { body: JSON.stringify({ ids }) });
    if (result !== null) {
      // Remove the items from local state
      setItems(prev => prev.filter(item => !ids.includes((item as any).id)));
      return true;
    }
    return false;
  }, [api, baseUrl]);

  const fetchAll = useCallback(async (): Promise<T[] | null> => {
    const result = await api.get(baseUrl);
    if (result) {
      setItems(result);
    }
    return result;
  }, [api, baseUrl]);

  const fetchById = useCallback(async (id: string): Promise<T | null> => {
    return api.get(`${baseUrl}/${id}`);
  }, [api, baseUrl]);

  const refresh = useCallback(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    items,
    loading: api.loading,
    error: api.error,
    create,
    update,
    delete: deleteItem,
    bulkDelete,
    fetchAll,
    fetchById,
    refresh,
  };
}
