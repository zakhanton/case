import type { ReactNode } from 'react';
import clsx from 'clsx';

/**
 * Storybook decorator for narrow-screen previews of page templates (story `decorators`, inside `templateFrame`):
 * shows the story in a device-sized frame, centered on a muted background, so the template lays itself out as it
 * does on that screen. Templates measure their own width, not the window's, so the frame is enough.
 * `phone` is 384px wide (`w-96`), `tablet` 768px (`w-192`, the `md` breakpoint); both shrink to fit.
 */
export function deviceFrame(device: 'phone' | 'tablet') {
  return function DeviceFrame(Story: () => ReactNode) {
    return (
      <div className="flex h-full w-full justify-center bg-surface-muted p-xxl">
        <div
          data-device={device}
          className={clsx(
            'h-full max-w-full overflow-hidden rounded-2xl border border-line bg-surface',
            device === 'phone' ? 'w-96' : 'w-192',
          )}
        >
          {Story()}
        </div>
      </div>
    );
  };
}
