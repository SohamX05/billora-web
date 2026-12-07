/**
 * Download options shown after trial sign-up / purchase and in the customer account.
 * Each platform routes through /api/download/:platform on the Express server.
 */
export type PlatformId = 'windows' | 'macos' | 'linux' | 'android' | 'ios' | 'web';

export type Platform = {
  id: PlatformId;
  name: string;
  detail: string;
  url: string;
  actionLabel: string;
};

export const platforms: Platform[] = [
  { id: 'windows', name: 'Windows', detail: 'Windows 10 and 11 · Desktop installer', url: '/api/download/windows', actionLabel: 'Download for Windows' },
  { id: 'macos', name: 'macOS', detail: 'macOS 12 or later · Universal DMG', url: '/api/download/macos', actionLabel: 'Download for macOS' },
  { id: 'linux', name: 'Linux', detail: 'Ubuntu 20.04+ (.deb) · Desktop package', url: '/api/download/linux', actionLabel: 'Download for Linux' },
  { id: 'android', name: 'Android', detail: 'Android 8 or later · APK / Play build', url: '/api/download/android', actionLabel: 'Get it for Android' },
  { id: 'ios', name: 'iPhone and iPad', detail: 'iOS 15 or later · Setup guide', url: '/api/download/ios', actionLabel: 'Get it for iPhone' },
  { id: 'web', name: 'Web app', detail: 'Chrome, Edge or Firefox · Access details', url: '/api/download/web', actionLabel: 'Get web app details' },
];
