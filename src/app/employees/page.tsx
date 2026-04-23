'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import type { EmployeeDto } from '@/application/dtos/EmployeeDto';
import type { ApiErrorResponse, ApiSuccessResponse } from '@/interfaces/http/helpers/apiResponse';

const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'Support',
  'Operations',
  'Finance',
  'People',
] as const;

type ApiResponse = ApiSuccessResponse<EmployeeDto[]> | ApiErrorResponse;

export default function EmployeesPage(): JSX.Element {
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState<string>('');
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const url = useMemo(() => {
    const params = new URLSearchParams();
    if (query.trim().length > 0) params.set('q', query.trim());
    if (department) params.set('department', department);
    const qs = params.toString();
    return qs ? `/api/employees?${qs}` : '/api/employees';
  }, [query, department]);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const timer = setTimeout(() => {
      setIsLoading(true);
      setError(null);

      fetch(url, { signal: controller.signal })
        .then(async (res) => {
          const body = (await res.json()) as ApiResponse;
          if (!body.success) {
            throw new Error(body.error.message);
          }
          setEmployees(body.data);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setError(err instanceof Error ? err.message : 'Unknown error');
          setEmployees([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, 150);

    return (): void => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url]);

  return (
    <main
      style={{
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
        padding: '3rem 1.5rem',
      }}
    >
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          Employee Directory
        </h1>
        <p style={{ color: 'var(--color-muted)' }}>
          Search the directory by name, email, position, or department.
        </p>
      </header>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}
      >
        <input
          type="search"
          placeholder="Search employees…"
          value={query}
          onChange={(e): void => setQuery(e.target.value)}
          aria-label="Search employees"
          style={{
            padding: '0.65rem 0.9rem',
            fontSize: '1rem',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
          }}
        />
        <select
          value={department}
          onChange={(e): void => setDepartment(e.target.value)}
          aria-label="Filter by department"
          style={{
            padding: '0.65rem 0.9rem',
            fontSize: '1rem',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
          }}
        >
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </section>

      <section aria-live="polite" aria-busy={isLoading}>
        {error && (
          <div
            role="alert"
            style={{
              padding: '0.75rem 1rem',
              background: '#3a1414',
              border: '1px solid #7f1d1d',
              borderRadius: 'var(--radius)',
              color: '#fecaca',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        <p
          style={{
            color: 'var(--color-muted)',
            fontSize: '0.875rem',
            marginBottom: '0.75rem',
          }}
        >
          {isLoading
            ? 'Searching…'
            : `${employees.length} ${employees.length === 1 ? 'result' : 'results'}`}
        </p>

        {!isLoading && employees.length === 0 && !error && (
          <div
            style={{
              padding: '2rem',
              textAlign: 'center',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius)',
              color: 'var(--color-muted)',
            }}
          >
            No employees match your search.
          </div>
        )}

        <ul
          style={{
            listStyle: 'none',
            display: 'grid',
            gap: '0.5rem',
          }}
        >
          {employees.map((emp) => (
            <li
              key={emp.id}
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
                padding: '1rem 1.25rem',
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: '0.25rem 1rem',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: '1rem' }}>{emp.name}</div>
                <div style={{ color: 'var(--color-muted)', fontSize: '0.875rem' }}>
                  {emp.position} · {emp.email}
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '0.25rem 0.6rem',
                  borderRadius: '999px',
                  background: '#1e3a8a33',
                  color: '#93c5fd',
                  border: '1px solid #1e3a8a',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {emp.department}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
