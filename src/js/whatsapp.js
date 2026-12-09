export const WA_NUMBER = '6281293958590';

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message) {
  const url = buildWhatsAppUrl(message);
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  return { ok: Boolean(win), url };
}

export function normalizeIndonesianPhone(phone) {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

export function isValidIndonesianPhone(phone) {
  const normalized = normalizeIndonesianPhone(phone);
  return /^628[0-9]{7,12}$/.test(normalized);
}

export function formatRegisterMessage({ name, phone, packageName, address, coordinates }) {
  return [
    'Halo Admin Real Data Solusindo, saya ingin daftar pasang baru:',
    `• Nama: ${name}`,
    `• No. HP: ${normalizeIndonesianPhone(phone)}`,
    `• Paket: ${packageName}`,
    `• Alamat: ${address}`,
    coordinates ? `• Koordinat: ${coordinates}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatTicketMessage({ customerId, name, issue }) {
  return [
    'Halo CS Real Data Solusindo, saya ingin lapor gangguan:',
    `• ID Pelanggan: ${customerId || '-'}`,
    `• Nama: ${name}`,
    `• Keluhan: ${issue}`,
  ].join('\n');
}
