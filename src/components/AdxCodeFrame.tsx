import React, { useMemo } from 'react';

interface AdxCodeFrameProps {
  htmlCode: string;
  height: number;
  width?: number;
  title: string;
  className?: string;
}

/**
 * Renders a pasted AdX / HTML / <script> ad snippet inside an isolated sandboxed iframe
 * so third-party scripts never interfere with React rendering, host storage, or app styling.
 */
export function AdxCodeFrame({ htmlCode, height, width, title, className = '' }: AdxCodeFrameProps) {
  const srcDoc = useMemo(() => {
    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: system-ui, sans-serif;
      }
    </style>
  </head>
  <body>${htmlCode}</body>
</html>`;
  }, [htmlCode]);

  return (
    <iframe
      title={title}
      srcDoc={srcDoc}
      style={{
        height: `${height}px`,
        width: width ? `${width}px` : '100%',
        maxWidth: '100%',
      }}
      className={`border-0 overflow-hidden bg-transparent block ${width ? '' : 'w-full'} ${className}`}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
      loading="lazy"
    />
  );
}
