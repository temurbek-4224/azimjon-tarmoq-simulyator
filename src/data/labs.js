import { deviceTypes } from './deviceTypes.js'

const positions = {
  pc1: { x: 120, y: 190 },
  pc2: { x: 620, y: 190 },
  switch1: { x: 370, y: 190 },
  router1: { x: 370, y: 190 },
  router2: { x: 560, y: 190 },
}

function makeNode(id, type, name, position, config = {}) {
  const device = deviceTypes[type]

  return {
    id,
    type: 'device',
    position,
    data: {
      name,
      typeLabel: device.label,
      deviceType: type,
      icon: device.icon,
      config,
    },
  }
}

function makeEdge(id, source, target) {
  return {
    id,
    source,
    target,
    label: 'Kabel',
    type: 'smoothstep',
  }
}

const emptyConfig = {
  pc: { ip: '', subnetMask: '', gateway: '' },
  router: { interfaces: [], staticRoutes: [] },
  switch: { ports: [] },
}

export const labs = [
  {
    id: 'lab-switch-two-pc',
    title: 'Switch orqali 2 ta PC ulash',
    description:
      'PC1 va PC2 qurilmalarini Switch1 orqali ulang. Ikkala PC bir subnetda bo‘lsin va ping muvaffaqiyatli ishlasin.',
    difficulty: 'Boshlang‘ich',
    goal: 'PC1 va PC2 bir subnetda Switch1 orqali aloqa qilsin.',
    checkerKey: 'switchTwoPc',
    expectedSource: 'PC1',
    expectedTarget: 'PC2',
    hints: [
      'PC1 va PC2 ni Switch1 ga kabel bilan ulang.',
      'Ikkala PC uchun bir subnetdagi IP va subnet mask kiriting.',
      'Gateway bu laboratoriyada majburiy emas.',
    ],
    initialTopology: {
      nodes: [
        makeNode('lab1-pc1', 'pc', 'PC1', positions.pc1, emptyConfig.pc),
        makeNode('lab1-switch1', 'switch', 'Switch1', positions.switch1, emptyConfig.switch),
        makeNode('lab1-pc2', 'pc', 'PC2', positions.pc2, emptyConfig.pc),
      ],
      edges: [],
      deviceCounts: { pc: 2, switch: 1, router: 0 },
    },
  },
  {
    id: 'lab-ip-ping',
    title: 'IP sozlash va ping tekshirish',
    description:
      'Tayyor topologiyada PC1 va PC2 uchun IP manzil va subnet mask kiriting. Ping orqali aloqani tekshiring.',
    difficulty: 'Boshlang‘ich',
    goal: 'Tayyor ulanishda PC1 va PC2 IP sozlamalari orqali ping qilsin.',
    checkerKey: 'ipPing',
    expectedSource: 'PC1',
    expectedTarget: 'PC2',
    hints: [
      'PC1 va PC2 bir subnetda bo‘lishi kerak.',
      'Masalan: 192.168.1.10/255.255.255.0 va 192.168.1.20/255.255.255.0.',
    ],
    initialTopology: {
      nodes: [
        makeNode('lab2-pc1', 'pc', 'PC1', positions.pc1, emptyConfig.pc),
        makeNode('lab2-switch1', 'switch', 'Switch1', positions.switch1, emptyConfig.switch),
        makeNode('lab2-pc2', 'pc', 'PC2', positions.pc2, emptyConfig.pc),
      ],
      edges: [
        makeEdge('lab2-cable-pc1-switch1', 'lab2-pc1', 'lab2-switch1'),
        makeEdge('lab2-cable-switch1-pc2', 'lab2-switch1', 'lab2-pc2'),
      ],
      deviceCounts: { pc: 2, switch: 1, router: 0 },
    },
  },
  {
    id: 'lab-router-two-subnets',
    title: 'Router orqali 2 subnetni bog‘lash',
    description:
      'PC1 va PC2 turli subnetlarda joylashgan. Router1 interfeyslarini sozlang, PC gatewaylarini kiriting va pingni ishlating.',
    difficulty: 'O‘rta',
    goal: 'Router1 ikki subnet orasida marshrutlashni bajarsin.',
    checkerKey: 'routerTwoSubnets',
    expectedSource: 'PC1',
    expectedTarget: 'PC2',
    hints: [
      'PC1 va PC2 turli subnetlarda bo‘lishi kerak.',
      'Router1 ning har bir PC tomondagi interfeysiga shu subnetdan IP bering.',
      'PC gateway manzili Router1 interfeys IP manziliga teng bo‘lishi kerak.',
    ],
    initialTopology: {
      nodes: [
        makeNode('lab3-pc1', 'pc', 'PC1', positions.pc1, emptyConfig.pc),
        makeNode('lab3-router1', 'router', 'Router1', positions.router1, emptyConfig.router),
        makeNode('lab3-pc2', 'pc', 'PC2', positions.pc2, emptyConfig.pc),
      ],
      edges: [
        makeEdge('lab3-cable-pc1-router1', 'lab3-pc1', 'lab3-router1'),
        makeEdge('lab3-cable-router1-pc2', 'lab3-router1', 'lab3-pc2'),
      ],
      deviceCounts: { pc: 2, switch: 0, router: 1 },
    },
  },
  {
    id: 'lab-static-route',
    title: 'Static route bilan 2 tarmoqni bog‘lash',
    description:
      'PC1 — Router1 — Router2 — PC2 topologiyasida ikki tarmoqni static route yordamida bog‘lang.',
    difficulty: 'Murakkab',
    goal: 'Router1 va Router2 static route orqali qarama-qarshi subnetlarga yetib borsin.',
    checkerKey: 'staticRoute',
    expectedSource: 'PC1',
    expectedTarget: 'PC2',
    hints: [
      'PC1 va PC2 turli subnetlarda bo‘lishi kerak.',
      'Routerlar orasidagi link uchun alohida kichik subnet ishlating.',
      'Router1 da PC2 tarmog‘iga, Router2 da PC1 tarmog‘iga static route qo‘shing.',
    ],
    initialTopology: {
      nodes: [
        makeNode('lab4-pc1', 'pc', 'PC1', { x: 90, y: 190 }, emptyConfig.pc),
        makeNode('lab4-router1', 'router', 'Router1', { x: 270, y: 190 }, emptyConfig.router),
        makeNode('lab4-router2', 'router', 'Router2', { x: 500, y: 190 }, emptyConfig.router),
        makeNode('lab4-pc2', 'pc', 'PC2', { x: 700, y: 190 }, emptyConfig.pc),
      ],
      edges: [
        makeEdge('lab4-cable-pc1-router1', 'lab4-pc1', 'lab4-router1'),
        makeEdge('lab4-cable-router1-router2', 'lab4-router1', 'lab4-router2'),
        makeEdge('lab4-cable-router2-pc2', 'lab4-router2', 'lab4-pc2'),
      ],
      deviceCounts: { pc: 2, switch: 0, router: 2 },
    },
  },
  {
    id: 'lab-fix-error',
    title: 'Xatoni topish va tuzatish',
    description:
      'Tayyor topologiyada noto‘g‘ri gateway yoki IP sozlamasi mavjud. Xatoni toping, to‘g‘rilang va pingni muvaffaqiyatli qiling.',
    difficulty: 'O‘rta',
    goal: 'Noto‘g‘ri gateway sozlamasini tuzatib, PC1 dan PC2 ga pingni ishlating.',
    checkerKey: 'fixError',
    expectedSource: 'PC1',
    expectedTarget: 'PC2',
    hints: [
      'PC1 gateway manzili Router1 ning PC1 subnetidagi interfeysiga mos bo‘lishi kerak.',
      'PC2 gateway manzili Router1 ning PC2 subnetidagi interfeysiga mos bo‘lishi kerak.',
    ],
    initialTopology: {
      nodes: [
        makeNode('lab5-pc1', 'pc', 'PC1', positions.pc1, {
          ip: '192.168.1.10',
          subnetMask: '255.255.255.0',
          gateway: '192.168.1.254',
        }),
        makeNode('lab5-router1', 'router', 'Router1', positions.router1, {
          interfaces: [
            {
              edgeId: 'lab5-cable-pc1-router1',
              connectedNodeId: 'lab5-pc1',
              name: 'eth0',
              connectedTo: 'PC1',
              ip: '192.168.1.1',
              subnetMask: '255.255.255.0',
            },
            {
              edgeId: 'lab5-cable-router1-pc2',
              connectedNodeId: 'lab5-pc2',
              name: 'eth1',
              connectedTo: 'PC2',
              ip: '192.168.2.1',
              subnetMask: '255.255.255.0',
            },
          ],
          staticRoutes: [],
        }),
        makeNode('lab5-pc2', 'pc', 'PC2', positions.pc2, {
          ip: '192.168.2.20',
          subnetMask: '255.255.255.0',
          gateway: '192.168.2.1',
        }),
      ],
      edges: [
        makeEdge('lab5-cable-pc1-router1', 'lab5-pc1', 'lab5-router1'),
        makeEdge('lab5-cable-router1-pc2', 'lab5-router1', 'lab5-pc2'),
      ],
      deviceCounts: { pc: 2, switch: 0, router: 1 },
    },
  },
]

export function getLabById(labId) {
  return labs.find((lab) => lab.id === labId) ?? null
}
