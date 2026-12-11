import React from 'react';
import toast from 'react-hot-toast';
import { Tick02Icon, AlertCircleIcon, InformationCircleIcon } from 'hugeicons-react';

export const useNotification = () => {
  const showSuccess = (message: string, title?: string) => {
    toast.custom(
      (t) =>
        React.createElement(
          'div',
          {
            className: `${
              t.visible ? 'animate-enter' : 'animate-leave'
            } max-w-md w-full bg-zinc-900 text-white shadow-2xl rounded-md pointer-events-auto flex items-center p-3.5 border border-zinc-800 space-x-3 select-none font-sans`,
          },
          [
            React.createElement(
              'div',
              {
                key: 'icon',
                className: 'w-6 h-6 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center shrink-0 shadow-sm font-bold',
              },
              React.createElement(Tick02Icon, { size: 14 })
            ),
            React.createElement(
              'div',
              { key: 'text', className: 'flex-1 space-y-0.5 text-left' },
              [
                title ? React.createElement('p', { key: 'title', className: 'text-xs font-bold text-white' }, title) : null,
                React.createElement('p', { key: 'msg', className: 'text-xs font-medium text-zinc-200 leading-snug' }, message),
              ]
            ),
          ]
        ),
      { duration: 4000, position: 'top-right' }
    );
  };

  const showError = (message: string, title?: string) => {
    toast.custom(
      (t) =>
        React.createElement(
          'div',
          {
            className: `${
              t.visible ? 'animate-enter' : 'animate-leave'
            } max-w-md w-full bg-zinc-900 text-white shadow-2xl rounded-md pointer-events-auto flex items-center p-3.5 border border-red-900/60 space-x-3 select-none font-sans`,
          },
          [
            React.createElement(
              'div',
              {
                key: 'icon',
                className: 'w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0 shadow-sm',
              },
              React.createElement(AlertCircleIcon, { size: 14 })
            ),
            React.createElement(
              'div',
              { key: 'text', className: 'flex-1 space-y-0.5 text-left' },
              [
                title ? React.createElement('p', { key: 'title', className: 'text-xs font-bold text-red-400' }, title) : null,
                React.createElement('p', { key: 'msg', className: 'text-xs font-medium text-zinc-200 leading-snug' }, message),
              ]
            ),
          ]
        ),
      { duration: 5000, position: 'top-right' }
    );
  };

  const showInfo = (message: string, title?: string) => {
    toast.custom(
      (t) =>
        React.createElement(
          'div',
          {
            className: `${
              t.visible ? 'animate-enter' : 'animate-leave'
            } max-w-md w-full bg-zinc-900 text-white shadow-2xl rounded-md pointer-events-auto flex items-center p-3.5 border border-teal-800/60 space-x-3 select-none font-sans`,
          },
          [
            React.createElement(
              'div',
              {
                key: 'icon',
                className: 'w-6 h-6 rounded-full bg-teal-500 text-zinc-950 flex items-center justify-center shrink-0 shadow-sm font-bold',
              },
              React.createElement(InformationCircleIcon, { size: 14 })
            ),
            React.createElement(
              'div',
              { key: 'text', className: 'flex-1 space-y-0.5 text-left' },
              [
                title ? React.createElement('p', { key: 'title', className: 'text-xs font-bold text-teal-400' }, title) : null,
                React.createElement('p', { key: 'msg', className: 'text-xs font-medium text-zinc-200 leading-snug' }, message),
              ]
            ),
          ]
        ),
      { duration: 4000, position: 'top-right' }
    );
  };

  return { showSuccess, showError, showInfo };
};
