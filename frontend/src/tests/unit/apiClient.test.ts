import { describe, expect, it } from 'vitest';
import { normalizeApiBaseUrl } from '@/api/client';

describe('normalización de URL de API', () => {
  it('elimina barras finales del backend configurado', () => {
    expect(normalizeApiBaseUrl('https://universidad-digital-lbop.onrender.com/')).toBe(
      'https://universidad-digital-lbop.onrender.com',
    );
  });

  it('usa la dirección local solo durante el desarrollo', () => {
    expect(normalizeApiBaseUrl(undefined)).toBe('http://127.0.0.1:8000');
  });

  it('falla explícitamente si falta la URL en producción', () => {
    expect(() => normalizeApiBaseUrl(undefined, false)).toThrow('VITE_API_BASE_URL');
  });
});
