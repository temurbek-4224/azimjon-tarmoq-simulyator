export const deviceTypes = {
  pc: {
    type: 'pc',
    label: 'PC',
    namePrefix: 'PC',
    icon: '💻',
    description: 'Foydalanuvchi kompyuteri',
  },
  switch: {
    type: 'switch',
    label: 'Switch',
    namePrefix: 'Switch',
    icon: '🔀',
    description: 'Lokal tarmoq kommutatori',
  },
  router: {
    type: 'router',
    label: 'Router',
    namePrefix: 'Router',
    icon: '📡',
    description: 'Tarmoqlararo marshrutizator',
  },
}

export const deviceTypeList = Object.values(deviceTypes)
