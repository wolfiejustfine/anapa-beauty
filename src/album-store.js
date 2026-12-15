// One local record per layout and location. A failed replacement leaves the old card intact.
export function albumStore(layout, api) {
  const prefix = layout + '/'
  const jpeg = (s) => typeof s === 'string' && /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(s)
  let database
  async function connect() {
    if (!database) {
      database = new Promise((resolve, reject) => {
        const open = api.open('anapa-beauty-postcards', 1)
        open.onupgradeneeded = () => open.result.createObjectStore('pictures')
        open.onerror = () => reject(open.error)
        open.onblocked = () => reject(new Error('Storage unavailable'))
        open.onsuccess = () => {
          const db = open.result
          db.onversionchange = () => {
            db.close()
            database = null
          }
          resolve(db)
        }
      })
    }
    try {
      return await database
    } catch (error) {
      database = null
      throw error
    }
  }
  async function transaction(mode, action) {
    const db = await connect()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('pictures', mode)
      const result = action(tx.objectStore('pictures'))
      tx.oncomplete = () => resolve(result())
      tx.onabort = () => reject(tx.error)
    })
  }
  return {
    read(keys) {
      return transaction('readonly', (store) => {
        const records = keys.map((k) => [k, store.get(prefix + k)])
        return () =>
          new Map(
            records.map(([key, r]) => [key, r.result]).filter(([, v]) => jpeg(v?.image) && jpeg(v?.thumb)),
          )
      })
    },
    put(key, data) {
      return transaction('readwrite', (store) => {
        if (data) store.put(data, prefix + key)
        else store.delete(prefix + key)
        return () => true
      })
    },
  }
}
