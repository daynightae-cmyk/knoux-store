type KAPI = { getState: () => { presence?: string } }
 type KW = Window & { q?: KAPI | null }
 const w = {} as KW
 w.q = { getState: () => ({}) } as unknown as KAPI
 console.log(w.q)
