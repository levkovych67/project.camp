// src/widgets/Stage3D/SceneBoundary.tsx
// WebGL може бути вимкнений у браузері. Тоді замість сцени стає fallback, а сторінка працює далі.
'use client';

import { Component } from 'react';
import type { ReactNode } from 'react';

export class SceneBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children;
  }
}
