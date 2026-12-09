import { describe, expect, it } from 'vitest';
import { API_ROUTES } from './api.js';

describe('API_ROUTES', () => {
  it('exposes folder and project organization endpoints', () => {
    expect(API_ROUTES.folders).toBe('/folders');
    expect(API_ROUTES.folder('abc')).toBe('/folders/abc');
    expect(API_ROUTES.projectFavorite('p1')).toBe('/projects/p1/favorite');
    expect(API_ROUTES.projectFolder('p1')).toBe('/projects/p1/folder');
  });
});