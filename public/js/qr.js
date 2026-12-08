/* global qrcode */
export function qrSvg(text, px = 4) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: px, margin: 2, scalable: true }); }
