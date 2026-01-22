export function copyLocalStorage(): Promise<Record<string, string>> {
  return new Promise(resolve => {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab?.id) return resolve({})

      chrome.scripting.executeScript(
        {
          target: { tabId: tab.id },
          func: () => {
            const data: Record<string, string> = {}
            for (let i = 0; i < localStorage.length; i++) {
              const key = localStorage.key(i)
              if (key) data[key] = localStorage.getItem(key) ?? ''
            }
            return data
          },
        },
        async (res) => {
          const data = res?.[0]?.result ?? {}
          // Save to extension storage instead of clipboard, with safety check
          if (chrome?.storage?.local) {
            await chrome.storage.local.set({ localStorageBackup: data })
          }
          resolve(data)
        }
      )
    })
  })
}

export async function pasteLocalStorage(dataToPaste?: Record<string, string>) {
  chrome.tabs.query({ active: true, currentWindow: true }, async ([tab]) => {
    if (!tab?.id) return

    let data: Record<string, any> = {};

    // If no specific data provided, get from extension storage
    if (!dataToPaste) {
      if (chrome?.storage?.local) {
        const result = await chrome.storage.local.get(['localStorageBackup']);
        data = result.localStorageBackup || {};
      }
    } else {
      data = dataToPaste;
    }

    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (storageData: Record<string, string>) => {
        Object.entries(storageData).forEach(([k, v]) => {
          localStorage.setItem(k, String(v))
        })
      },
      args: [data],
    })
  })
}
