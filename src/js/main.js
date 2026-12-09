import Alpine from 'alpinejs';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { areas, packages } from '../data/packages.js';
import { faqs } from '../data/faq.js';
import {
  buildWhatsAppUrl,
  openWhatsApp,
  isValidIndonesianPhone,
  formatRegisterMessage,
  formatTicketMessage,
} from './whatsapp.js';

window.Alpine = Alpine;

const coveredAreas = [
  { name: 'muncung', label: 'Desa Muncung / Kronjo', tag: 'Muncung' },
  { name: 'kemiri', label: 'Kecamatan Kemiri & Sekitarnya', tag: 'Kemiri' },
  { name: 'gs', label: 'Kawasan Cluster GS', tag: 'GS' },
  { name: 'pulau', label: 'Wilayah Kepulauan / Pesisir', tag: 'Pulau' },
  { name: 'rajeg', label: 'Rajeg & Rajeg Bersinar', tag: 'Lainnya' },
  { name: 'kedungdalem', label: 'Desa Kedungdalem & Mauk', tag: 'Lainnya' },
  { name: 'puri', label: 'Kawasan Perumahan Puri', tag: 'Lainnya' },
  { name: 'kelapa', label: 'Kelapa Dua & Sekitarnya', tag: 'Umum' },
  { name: 'sengon', label: 'Wilayah Sengon', tag: 'Umum' },
];

document.addEventListener('alpine:init', () => {
  Alpine.data('landingApp', () => ({
    mobileMenu: false,
    ticketModal: false,
    legalModal: null,
    activeArea: 'Umum',
    selectedFaq: 1,
    searchArea: '',
    coverageResult: null,
    formError: '',
    fallbackWaUrl: '',
    geoStatus: '',
    ticketFallbackUrl: '',
    areas,
    packages,
    faqs,
    form: {
      name: '',
      phone: '',
      packageName: 'SILVER-20MBPS',
      address: '',
      coordinates: '',
    },
    ticket: {
      customerId: '',
      name: '',
      issue: '',
    },

    get filteredPackages() {
      if (this.activeArea === 'Semua') return this.packages;
      return this.packages.filter((pkg) => pkg.area === this.activeArea);
    },

    formatPrice(price) {
      return new Intl.NumberFormat('id-ID').format(price);
    },

    waUrl(message) {
      return buildWhatsAppUrl(message);
    },

    checkCoverage() {
      if (!this.searchArea.trim()) {
        this.coverageResult = {
          status: 'empty',
          message: 'Silakan ketik nama lokasi atau perumahan Anda terlebih dahulu.',
        };
        return;
      }
      const query = this.searchArea.toLowerCase();
      const found = coveredAreas.find(
        (a) => query.includes(a.name) || a.label.toLowerCase().includes(query)
      );
      if (found) {
        this.coverageResult = {
          status: 'success',
          title: 'Kabar Baik! Area Anda Terjangkau Fiber Optic',
          message: `Wilayah ${found.label} sudah memiliki tiang ODP aktif. Anda dapat langsung memilih paket khusus area ini.`,
          tag: found.tag,
        };
      } else {
        this.coverageResult = {
          status: 'checking',
          title: 'Area Terdaftar untuk Pengecekan Lapangan',
          message:
            'Lokasi Anda sedang dalam tahap ekspansi jaringan tiang fiber optik. Silakan daftarkan lokasi Anda untuk penarikan jalur ODP terdekat.',
        };
      }
    },

    detectLocation() {
      this.geoStatus = '';
      if (!navigator.geolocation) {
        this.geoStatus = 'Browser tidak mendukung deteksi lokasi otomatis.';
        return;
      }
      this.geoStatus = 'Mengambil koordinat lokasi...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.form.coordinates = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
          this.geoStatus = 'Koordinat berhasil diambil.';
        },
        () => {
          this.geoStatus = 'Gagal mengambil lokasi. Pastikan izin lokasi diaktifkan.';
        }
      );
    },

    submitRegistration() {
      this.formError = '';
      this.fallbackWaUrl = '';

      if (!isValidIndonesianPhone(this.form.phone)) {
        this.formError = 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 081234567890).';
        return;
      }

      const msg = formatRegisterMessage(this.form);
      const { ok, url } = openWhatsApp(msg);
      if (!ok) {
        this.fallbackWaUrl = url;
      }
    },

    submitTicket() {
      this.ticketFallbackUrl = '';
      const msg = formatTicketMessage(this.ticket);
      const { ok, url } = openWhatsApp(msg);
      if (ok) {
        this.ticketModal = false;
      } else {
        this.ticketFallbackUrl = url;
      }
    },
  }));
});

Alpine.start();
AOS.init({ once: true, duration: 700 });
