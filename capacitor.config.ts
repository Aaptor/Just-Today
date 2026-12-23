/**
 * Capacitor configuration for wrapping the "Just Today" Vite PWA as a native
 * Android (or iOS) app when desired alongside or instead of Bubblewrap TWA.
 *
 * Zero-import typed config so `tsc` stays green before `@capacitor/cli` is installed.
 */
interface CapacitorAppConfig {
  appId: string;
  appName: string;
  webDir: string;
  backgroundColor?: string;
  server?: {
    androidScheme?: 'http' | 'https';
    cleartext?: boolean;
  };
  android?: {
    backgroundColor?: string;
    allowMixedContent?: boolean;
    captureInput?: boolean;
    webContentsDebuggingEnabled?: boolean;
  };
  plugins?: {
    StatusBar?: {
      /** 'DARK' renders light status bar icons on our dark #0B0D12 chrome. */
      style?: 'DARK' | 'LIGHT' | 'DEFAULT';
      backgroundColor?: string;
      overlaysWebView?: boolean;
    };
    SplashScreen?: {
      launchShowDuration?: number;
      launchAutoHide?: boolean;
      backgroundColor?: string;
      androidSplashResourceName?: string;
      androidScaleType?: string;
      showSpinner?: boolean;
    };
  };
}

const config: CapacitorAppConfig = {
  appId: 'com.aaptor.justtoday',
  appName: 'Just Today',
  webDir: 'dist',
  backgroundColor: '#0B0D12',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0B0D12',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0B0D12',
      overlaysWebView: false,
    },
    SplashScreen: {
      launchShowDuration: 450,
      launchAutoHide: true,
      backgroundColor: '#0B0D12',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
  },
};

export default config;
