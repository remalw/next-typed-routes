import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export type RouteSpec = {
  pattern: string;
  params: string[];
};

export function scanAppDir(appDir: string): RouteSpec[] {
  const routes: RouteSpec[] = [];

  function walk(dir: string): void {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const s = statSync(full);
      if (s.isDirectory()) {
        walk(full);
      } else if (entry === 'page.tsx' || entry === 'page.ts') {
        const rel = relative(appDir, dir);
        routes.push(toRouteSpec(rel));
      }
    }
  }

  walk(appDir);
  return routes;
}

function toRouteSpec(relPath: string): RouteSpec {
  const segments = relPath === '.' ? [''] : relPath.split('/');
  const pattern = '/' + segments.filter(Boolean).join('/');
  const params = segments.filter((s) => s.startsWith('[') && s.endsWith(']'))
    .map((s) => s.slice(1, -1));
  return { pattern, params };
}


export function isCatchAll(segment: string): boolean {
  return segment.startsWith('[...') && segment.endsWith(']');
}

export function isOptionalCatchAll(segment: string): boolean {
  return segment.startsWith('[[...') && segment.endsWith(']]');
}


export function stripRouteGroups(pattern: string): string {
  return pattern.replace(/\/\([^)]+\)/g, '');
}
