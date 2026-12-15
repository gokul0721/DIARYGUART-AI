/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - React ErrorBoundary for Firestore Security & Connection Errors
 */

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackTitle?: string; retryLabel?: string },
  State
> {
  constructor(props: { children: React.ReactNode; fallbackTitle?: string; retryLabel?: string }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Database access error'
    };
  }

  render() {
    if (this.state.hasError) {
      let parsedReason = this.state.errorMessage;
      try {
        const obj = JSON.parse(this.state.errorMessage);
        if (obj && obj.error) {
          parsedReason = `${obj.error} (${obj.operationType} on ${obj.path || 'Firestore'})`;
        }
      } catch {
        // plain string error
      }

      return (
        <div className="max-w-3xl mx-auto my-8 bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-900 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{this.props.fallbackTitle || 'Firestore Access Error'}</span>
          </div>
          <p className="text-xs font-mono bg-white/80 p-3 rounded-lg border border-rose-200 break-words">
            {parsedReason}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{this.props.retryLabel || 'Retry'}</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
