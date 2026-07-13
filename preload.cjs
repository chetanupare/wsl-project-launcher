const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    fetchProjectsData: () => ipcRenderer.invoke('fetch-projects-data'),
    fetchActiveContainers: () => ipcRenderer.invoke('fetch-active-containers'),
    fetchDdevDetails: (projectName) => ipcRenderer.invoke('fetch-ddev-details', projectName),
    launchProject: (projectName, ide) => ipcRenderer.invoke('launch-project', projectName, ide),
    resizeWindow: (isCollapsed) => ipcRenderer.invoke('resize-window', isCollapsed)
});
