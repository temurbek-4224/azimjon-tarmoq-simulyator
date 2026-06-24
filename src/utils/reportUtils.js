import { buildCurrentDeviceConfig } from './deviceConfigUtils.js'
import { labs } from '../data/labs.js'

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function getDeviceName(nodes, nodeId) {
  return nodes.find((node) => node.id === nodeId)?.data.name ?? 'Nomaʼlum qurilma'
}

function renderPcConfig(config) {
  return `
    <table>
      <tbody>
        <tr><th>IP</th><td>${escapeHtml(config.ip || 'Kiritilmagan')}</td></tr>
        <tr><th>Subnet mask</th><td>${escapeHtml(config.subnetMask || 'Kiritilmagan')}</td></tr>
        <tr><th>Gateway</th><td>${escapeHtml(config.gateway || 'Kiritilmagan')}</td></tr>
      </tbody>
    </table>
  `
}

function renderRouterConfig(config) {
  const interfaces = config.interfaces.length
    ? config.interfaces
        .map(
          (item) => `
            <tr>
              <td>${escapeHtml(item.name)}</td>
              <td>${escapeHtml(item.connectedTo)}</td>
              <td>${escapeHtml(item.ip || 'Kiritilmagan')}</td>
              <td>${escapeHtml(item.subnetMask || 'Kiritilmagan')}</td>
            </tr>
          `,
        )
        .join('')
    : '<tr><td colspan="4">Interfeys kiritilmagan</td></tr>'

  const routes = config.staticRoutes.length
    ? config.staticRoutes
        .map(
          (route) => `
            <tr>
              <td>${escapeHtml(route.destination || 'Kiritilmagan')}</td>
              <td>${escapeHtml(route.subnetMask || 'Kiritilmagan')}</td>
              <td>${escapeHtml(route.nextHop || 'Kiritilmagan')}</td>
            </tr>
          `,
        )
        .join('')
    : '<tr><td colspan="3">Static route kiritilmagan</td></tr>'

  return `
    <h4>Interfeyslar</h4>
    <table>
      <thead>
        <tr><th>Nomi</th><th>Ulangan qurilma</th><th>IP</th><th>Subnet mask</th></tr>
      </thead>
      <tbody>${interfaces}</tbody>
    </table>
    <h4>Static route</h4>
    <table>
      <thead>
        <tr><th>Destination network</th><th>Subnet mask</th><th>Next hop</th></tr>
      </thead>
      <tbody>${routes}</tbody>
    </table>
  `
}

function renderSwitchConfig(config) {
  const ports = config.ports.length
    ? config.ports
        .map(
          (port) => `
            <tr>
              <td>${escapeHtml(port.name)}</td>
              <td>${escapeHtml(port.connectedTo)}</td>
            </tr>
          `,
        )
        .join('')
    : '<tr><td colspan="2">Port ulanmagan</td></tr>'

  return `
    <table>
      <thead>
        <tr><th>Port</th><th>Ulangan qurilma</th></tr>
      </thead>
      <tbody>${ports}</tbody>
    </table>
  `
}

function renderDeviceConfig(node, nodes, edges) {
  const config = buildCurrentDeviceConfig(node, nodes, edges)

  if (node.data.deviceType === 'pc') {
    return renderPcConfig(config)
  }

  if (node.data.deviceType === 'router') {
    return renderRouterConfig(config)
  }

  return renderSwitchConfig(config)
}

function renderDevices(nodes, edges) {
  if (nodes.length === 0) {
    return '<p>Qurilmalar mavjud emas.</p>'
  }

  return nodes
    .map(
      (node) => `
        <article class="device-block">
          <h3>${escapeHtml(node.data.name)} <span>${escapeHtml(node.data.typeLabel)}</span></h3>
          ${renderDeviceConfig(node, nodes, edges)}
        </article>
      `,
    )
    .join('')
}

function renderConnections(nodes, edges) {
  if (edges.length === 0) {
    return '<p>Kabellar mavjud emas.</p>'
  }

  return `
    <table>
      <thead>
        <tr><th>#</th><th>Source device</th><th>Target device</th></tr>
      </thead>
      <tbody>
        ${edges
          .map(
            (edge, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${escapeHtml(getDeviceName(nodes, edge.source))}</td>
                <td>${escapeHtml(getDeviceName(nodes, edge.target))}</td>
              </tr>
            `,
          )
          .join('')}
      </tbody>
    </table>
  `
}

function renderPingResults(pingHistory) {
  if (pingHistory.length === 0) {
    return '<p>Ping natijalari mavjud emas.</p>'
  }

  return `
    <table>
      <thead>
        <tr><th>#</th><th>Status</th><th>Manba</th><th>Qabul qiluvchi</th><th>Natija</th></tr>
      </thead>
      <tbody>
        ${pingHistory
          .slice(0, 5)
          .map(
            (item, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${item.success ? 'Muvaffaqiyatli' : 'Xatolik'}</td>
                <td>${escapeHtml(item.sourceName || '-')}</td>
                <td>${escapeHtml(item.targetName || '-')}</td>
                <td>${escapeHtml(item.message)}</td>
              </tr>
            `,
          )
          .join('')}
      </tbody>
    </table>
  `
}

function renderLabResults(labResults = {}) {
  return `
    <table>
      <thead>
        <tr><th>#</th><th>Laboratoriya</th><th>Status</th><th>Feedback</th><th>Sana/vaqt</th></tr>
      </thead>
      <tbody>
        ${labs
          .map((lab, index) => {
            const result = labResults[lab.id]
            const dateTime = result?.dateTime
              ? new Intl.DateTimeFormat('uz-Latn-UZ', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(new Date(result.dateTime))
              : '-'

            return `
              <tr>
                <td>${index + 1}</td>
                <td>${escapeHtml(lab.title)}</td>
                <td>${escapeHtml(result?.status ?? 'Hali bajarilmagan')}</td>
                <td>${escapeHtml(result?.feedback ?? '-')}</td>
                <td>${escapeHtml(dateTime)}</td>
              </tr>
            `
          })
          .join('')}
      </tbody>
    </table>
  `
}

export function createReportHtml({ edges, labResults, nodes, pingHistory }) {
  const generatedAt = new Intl.DateTimeFormat('uz-Latn-UZ', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date())

  return `
    <!doctype html>
    <html lang="uz">
      <head>
        <meta charset="utf-8" />
        <title>Kompyuter tarmoqlari simulyatori hisoboti</title>
        <style>
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 32px;
            color: #111827;
            background: #ffffff;
            font-family: Arial, sans-serif;
            font-size: 13px;
            line-height: 1.45;
          }
          h1 { margin: 0 0 22px; font-size: 24px; }
          h2 {
            margin: 26px 0 10px;
            padding-bottom: 6px;
            border-bottom: 2px solid #111827;
            font-size: 17px;
          }
          h3 { margin: 16px 0 8px; font-size: 15px; }
          h3 span { color: #4b5563; font-size: 12px; font-weight: 400; }
          h4 { margin: 12px 0 6px; font-size: 13px; }
          p { margin: 0 0 8px; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
            page-break-inside: avoid;
          }
          th, td {
            padding: 7px 8px;
            border: 1px solid #9ca3af;
            text-align: left;
            vertical-align: top;
          }
          th { background: #f3f4f6; font-weight: 700; }
          .summary {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 10px;
          }
          .summary div {
            padding: 10px;
            border: 1px solid #9ca3af;
          }
          .summary strong { display: block; margin-bottom: 4px; }
          .device-block {
            margin-bottom: 14px;
            page-break-inside: avoid;
          }
          .note {
            padding: 10px;
            border: 1px solid #9ca3af;
            background: #f9fafb;
          }
          @media print {
            body { padding: 20mm; }
          }
        </style>
      </head>
      <body>
        <h1>Kompyuter tarmoqlari simulyatori hisoboti</h1>

        <h2>A) Umumiy ma’lumot</h2>
        <div class="summary">
          <div><strong>Sana/vaqt</strong>${escapeHtml(generatedAt)}</div>
          <div><strong>Qurilmalar soni</strong>${nodes.length}</div>
          <div><strong>Kabellar soni</strong>${edges.length}</div>
          <div><strong>Dasturchi</strong>Iminjonov Azimjon</div>
          <div><strong>Murojaat</strong>https://t.me/AZIMJON7878</div>
        </div>

        <h2>B) Qurilmalar ro‘yxati</h2>
        ${renderDevices(nodes, edges)}

        <h2>C) Ulanishlar</h2>
        ${renderConnections(nodes, edges)}

        <h2>D) Oxirgi ping natijalari</h2>
        ${renderPingResults(pingHistory)}

        <h2>E) Laboratoriya natijalari</h2>
        ${renderLabResults(labResults)}

        <h2>F) Izoh</h2>
        <p class="note">Ushbu dastur real paket darajasidagi emulator emas, balki o‘quv maqsadidagi mantiqiy tarmoq simulyatoridir.</p>

        <script>
          window.addEventListener('load', () => {
            window.focus();
            window.print();
          });
        </script>
      </body>
    </html>
  `
}

export function openPrintableReport(data) {
  const reportWindow = window.open('', '_blank')

  if (!reportWindow) {
    return false
  }

  reportWindow.document.open()
  reportWindow.document.write(createReportHtml(data))
  reportWindow.document.close()
  return true
}
