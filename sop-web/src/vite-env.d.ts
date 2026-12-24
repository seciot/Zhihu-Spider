/// <reference types="vite/client" />

interface SopDesktopBridge {
  isDesktop: boolean
}

interface Window {
  sopDesktop?: SopDesktopBridge
}
