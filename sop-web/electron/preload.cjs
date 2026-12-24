const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('sopDesktop', {
  isDesktop: true,
})
