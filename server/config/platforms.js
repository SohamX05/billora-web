export const PLATFORMS = {
  windows: { id: 'windows', name: 'Windows', filename: 'Billora-Setup-Windows.exe' },
  macos: { id: 'macos', name: 'macOS', filename: 'Billora-macOS.dmg' },
  linux: { id: 'linux', name: 'Linux', filename: 'billora-linux-amd64.deb' },
  android: { id: 'android', name: 'Android', filename: 'Billora-Android.apk' },
  ios: { id: 'ios', name: 'iPhone and iPad', filename: 'Billora-iOS-Guide.txt' },
  web: { id: 'web', name: 'Web app', filename: 'Billora-Web-Access.txt' },
};

export const VALID_PLATFORM_IDS = Object.keys(PLATFORMS);
