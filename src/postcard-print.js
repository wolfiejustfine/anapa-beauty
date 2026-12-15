import { mapped } from './geography.js'

// Preserve the whole WebGL frame, including portrait compositions. All type is below the picture.
export function printCard(source, spot, date) {
  const paper = document.createElement('canvas')
  const w = Math.min(1920, Math.max(1080, source.width), Math.floor((2304 * source.width) / source.height))
  const h = Math.round((w * source.height) / source.width)
  const edge = Math.round(w * 0.022)
  const foot = Math.round(w * 0.144)
  paper.width = w + 2 * edge
  paper.height = h + edge + foot
  const g = paper.getContext('2d')
  g.fillStyle = '#fffbef'
  g.fillRect(0, 0, paper.width, paper.height)
  g.imageSmoothingQuality = 'high'
  g.drawImage(source, edge, edge, w, h)
  g.translate(edge, h + edge)
  g.scale(w / 1200, w / 1200)
  const ink = '#0b4450',
    terra = '#bd4126'
  g.fillStyle = terra
  g.font = 'bold 18px "Segoe UI",sans-serif'
  g.fillText('А Н А П А   /   К Р А С И В О', 4, 39)
  g.fillStyle = ink
  g.font = 'bold italic 64px Georgia, serif'
  g.fillText(spot.title, 0, 108, 807)
  g.font = '17px "Segoe UI",sans-serif'
  g.fillStyle = '#48666a'
  g.fillText(
    mapped ? '© OpenStreetMap contributors · openstreetmap.org/copyright' : 'Высокий берег · По концепту',
    4,
    149,
  )
  // A circular cancellation and three wavy lines, drawn at print resolution.
  g.translate(1110, 81)
  g.rotate(-0.16)
  g.strokeStyle = ink
  g.fillStyle = ink
  g.lineWidth = 2.3
  for (const r of [69, 62]) {
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.stroke()
  }
  for (let j = 0; j < 3; j++) {
    g.beginPath()
    for (let i = 0; i < 165; i++) g.lineTo(-215 + i, -14 + j * 14 + Math.sin(i * 0.082) * 5)
    g.stroke()
  }
  g.beginPath()
  g.arc(0, -6, 21, Math.PI, 0)
  g.fillStyle = '#e57536'
  g.fill()
  for (let n = 0; n < 3; n++) {
    g.beginPath()
    g.moveTo(-33, 0 + n * 7)
    for (let j = 0; j < 3; j++) {
      g.quadraticCurveTo(-27 + j * 22, -6 + n * 7, -22 + j * 22, n * 7)
      g.quadraticCurveTo(-16 + j * 22, 6 + n * 7, -11 + j * 22, n * 7)
    }
    g.stroke()
  }
  g.fillStyle = ink
  g.font = 'bold 16px "Segoe UI",sans-serif'
  g.textAlign = 'center'
  g.fillText('№ ' + spot.number, 0, -36)
  g.fillText(date, 0, 39, 86)
  return paper.toDataURL('image/jpeg', 0.945)
}

// Keep a lightweight, unlettered preview so the grid need not decode six large prints.
export function thumbnail(source) {
  const sheet = document.createElement('canvas')
  const scale = Math.min(1, 640 / Math.max(source.width, source.height))
  sheet.width = Math.max(1, Math.round(source.width * scale))
  sheet.height = Math.max(1, Math.round(source.height * scale))
  sheet.getContext('2d').drawImage(source, 0, 0, sheet.width, sheet.height)
  return sheet.toDataURL('image/jpeg', 0.9)
}

// Sort only by location. Compress rows to the same width, including mixed orientations.
export async function printSeries(records) {
  const photos = await Promise.all(
    records.map(async (record) => {
      const photo = new Image()
      photo.src = record.image
      await photo.decode()
      return photo
    }),
  )
  const ratio = (p) => p.naturalWidth / p.naturalHeight
  const cols = photos.length === 3 || photos.filter((p) => ratio(p) < 1).length > 2 ? 3 : 2
  const paper = document.createElement('canvas')
  const g = paper.getContext('2d')
  const width = 2400,
    pad = 92,
    gap = 32,
    top = 296
  const rows = []
  let y = top
  for (let i = 0; i < photos.length; i += cols) {
    const row = photos.slice(i, i + cols)
    const total = row.reduce((n, p) => n + ratio(p), 0)
    const h = Math.round((width - pad * 2 - gap * (row.length - 1)) / total)
    rows.push({ row, y, h })
    y += h + gap
  }
  // Bound the long edge when every shot was taken in portrait.
  const scale = Math.min(1, 3800 / (y + pad))
  paper.width = Math.floor(width * scale)
  paper.height = Math.floor((y + pad) * scale)
  g.scale(scale, scale)
  g.fillStyle = '#063c47'
  g.fillRect(0, 0, width, y + pad)
  g.fillStyle = '#ffcb74'
  g.font = 'bold 30px "Segoe UI",sans-serif'
  g.fillText('К Р А С Н О Д А Р С К И Й   К Р А Й    /    Ч Ё Р Н О Е   М О Р Е', pad, 92)
  g.fillStyle = '#fff9eb'
  g.font = 'bold italic 134px Georgia,serif'
  g.fillText('Открытки из Анапы', pad - 8, 238)
  g.strokeStyle = '#ffcb74'
  g.lineWidth = 7
  g.beginPath()
  g.arc(2084, 190, 88, Math.PI, 0)
  g.fillStyle = '#f79254'
  g.fill()
  for (let n = 0; n < 3; n++) {
    g.beginPath()
    for (let i = 0; i < 448; i++) g.lineTo(1860 + i, 194 + Math.sin(i * 0.05) * 9 + n * 28)
    g.stroke()
  }
  g.shadowOffsetY = 6
  g.shadowBlur = 15
  g.shadowColor = '#002735'
  for (const { row, y, h } of rows) {
    let x = pad
    for (const p of row) {
      const w = ratio(p) * h
      g.drawImage(p, x, y, w, h)
      x += w + gap
    }
  }
  g.shadowColor = 'transparent'
  g.fillStyle = '#fff9eb'
  g.font = '32px "Segoe UI",sans-serif'
  g.fillText('Анапа. Красиво', pad, y + 42)
  g.textAlign = 'right'
  if (mapped) g.fillText('© OpenStreetMap contributors · openstreetmap.org/copyright', width - pad, y + 42)
  return paper.toDataURL('image/jpeg', 0.936)
}
