// Kamus Bahasa Indonesia (bahasa bawaan Privy).
// Kamus Inggris ada di en.ts dan HARUS punya struktur yang sama persis:
// TypeScript memberi error jika ada kunci yang kurang atau berlebih.
//
// Cara pakai di komponen:  const { t } = useLanguage();  lalu  t.nav.history
// Teks yang memakai angka ditulis sebagai fungsi, misalnya t.settings.storage.records(3).
export const id = {
  language: {
    label: "Bahasa",
    id: "Bahasa Indonesia",
    en: "English",
  },

  common: {
    cancel: "Batal",
    unknownDate: "Tanggal tidak diketahui",
    siteTitle: "Privy — Kompresor File Pribadi",
  },

  status: {
    idle: "Ditambahkan",
    queued: "Dalam antrean",
    processing: "Diproses",
    completed: "Selesai",
    failed: "Gagal",
    cancelled: "Dibatalkan",
  },

  upload: {
    release: "Lepaskan untuk menambahkan file",
    browseHint: "atau telusuri perangkat Anda",
    filesCount: (count: number) => `${count} file`,
    clearAll: "Hapus semua",
    format: "Format",
    size: "Ukuran",
    pages: "Halaman",
    dimensions: "Dimensi",
    pagesCount: (count: number) => `${count} halaman`,
    pagesUnavailable: "Jumlah halaman tidak tersedia",
    dimensionsUnavailable: "Dimensi tidak tersedia",
    readingDetails: "Membaca detail…",
    moveUp: (name: string) => `Pindahkan ${name} ke atas`,
    moveDown: (name: string) => `Pindahkan ${name} ke bawah`,
    remove: (name: string) => `Hapus ${name}`,
    rejectedTitle: (count: number) =>
      count === 1 ? "1 file tidak ditambahkan" : `${count} file tidak ditambahkan`,
    dismiss: "Tutup",
    // Alasan sebuah file ditolak (dipilih berdasarkan kode di types/file.ts).
    reasons: {
      unsupportedType: (formats: string) =>
        `Jenis file tidak didukung. Gunakan ${formats}.`,
      empty: "File ini kosong.",
      tooLarge: (limit: string) => `File ini lebih besar dari batas ${limit}.`,
      invalidContent: (ext: string) =>
        `Isi file tidak terlihat seperti file ${ext} yang asli.`,
      unreadable: "File ini tidak dapat dibaca.",
      duplicate: "File ini sudah ada di daftar.",
      limitReached: (limit: string) =>
        `Anda dapat menambahkan hingga ${limit} file sekaligus.`,
    },
  },

  overview: {
    greeting: {
      welcome: "Selamat datang.",
      morning: "Selamat pagi.",
      noon: "Selamat siang.",
      afternoon: "Selamat sore.",
      evening: "Selamat malam.",
      question: "Apa yang ingin Anda optimalkan hari ini?",
    },
    toolsLabel: "Alat",
    ready: "Siap",
    imageDescription: "Perkecil ukuran foto dan hasil pindai.",
    imageFormats: "JPG, JPEG, PNG, WEBP, AVIF",
    pdfCompressDescription: "Kecilkan ukuran dokumen PDF.",
    pdfCompressFormats: "Optimasi dan pratinjau PDF",
    pdfMergeDescription: "Gabungkan beberapa PDF menjadi satu.",
    pdfMergeFormats: "Atur urutan, beri nama, lalu unduh",
    idPhotoDescription: "Potong dan siapkan pas foto 3x4 atau 4x6.",
    idPhotoFormats: "Potong, lalu simpan sebagai PNG atau JPG",
    quickDrop: {
      label: "Tambah file",
      title: "Letakkan file Anda di sini",
      hint: "atau telusuri perangkat Anda",
      formats: "Gambar (JPG, PNG, WEBP, AVIF) dan file PDF",
      added: (images: number, pdfs: number) => {
        const parts: string[] = [];
        if (images > 0) parts.push(`${images} gambar`);
        if (pdfs > 0) parts.push(`${pdfs} PDF`);
        return `${parts.join(" dan ")} ditambahkan.`;
      },
      openImage: "Buka Kompresor Gambar",
      openPdf: "Buka Kompresor PDF",
    },
    statsTitle: "Penghematan Anda",
    statsLink: "Lihat statistik lengkap",
    recent: {
      title: "Aktivitas terbaru",
      viewAll: "Lihat semua",
      empty: "Belum ada aktivitas. File yang Anda proses akan tercantum di sini.",
    },
  },

  // Pesan yang dibuat di lib/worker. Di sana pesan disimpan sebagai KODE (lihat
  // src/i18n/message.ts), lalu diterjemahkan saat ditampilkan.
  messages: {
    noCanvas: "Browser ini tidak dapat membuat kanvas.",
    cannotSaveFormat: (format: string) =>
      `Browser ini tidak dapat menyimpan file ${format}. Pilih format output lain.`,
    imageDecodeFailed:
      "Gambar ini tidak dapat dibuka. File mungkin rusak, atau browser ini tidak mendukung formatnya.",
    imageUnreadable:
      "Gambar ini tidak dapat dibaca. File mungkin rusak, atau browser ini tidak mendukung formatnya.",
    transparentJpeg:
      "Gambar ini memiliki area transparan, dan JPG tidak dapat mempertahankan transparansi. Pilih PNG atau WEBP.",
    workerStopped: "Proses kompresi berhenti secara tiba-tiba.",
    compressionFailed: "Kompresi gagal secara tak terduga.",
    avifSavedAsWebp:
      "Browser tidak dapat menyimpan file AVIF, jadi gambar ini disimpan sebagai WEBP.",
    targetIgnoredPng:
      "Ukuran target tidak dipakai karena PNG disimpan tanpa kehilangan kualitas. Pilih output JPG atau WEBP untuk memakai target.",
    dimensionsReduced: "Dimensi gambar dikurangi untuk mencapai ukuran target.",
    tryLargerTarget: "Coba ukuran target yang lebih besar.",
    enableShrinkOrLargerTarget:
      "Aktifkan “Perkecil dimensi jika perlu” atau pilih ukuran target yang lebih besar.",
    pdfPassword:
      "PDF ini dilindungi kata sandi. Hapus kata sandinya di aplikasi PDF Anda terlebih dahulu, lalu tambahkan lagi.",
    pdfInvalid:
      "PDF ini tidak dapat dibaca. File mungkin rusak atau bukan PDF yang asli.",
    pdfEngine:
      "Mesin PDF Privy tidak dapat dimulai, jadi file ini belum diperiksa. Muat ulang halaman. Jika masih terjadi, jalankan “npm run check:deps” lalu mulai ulang aplikasi.",
    pdfFailedOpen: "PDF ini tidak dapat dibuka.",
    pdfCannotOptimize:
      "Privy tidak dapat mengoptimalkan PDF ini dengan aman. Coba Kompresi visual.",
    pdfCannotCombine:
      "PDF ini tidak dapat digabungkan dengan aman. Mungkin memakai fitur yang belum didukung.",
    pdfCompressFailed:
      "PDF ini tidak dapat dikompresi. Mungkin memakai fitur yang belum didukung.",
    pdfWorkerStopped: "Proses PDF berhenti secara tiba-tiba.",
    mergeNotStarted: "Penggabungan belum dimulai.",
    pdfRecompressed: (done: string, total: string) =>
      `${done} dari ${total} gambar JPEG dikompresi ulang.`,
    pdfOtherPictures: (count: string) =>
      `${count} gambar lain memakai format yang dibiarkan apa adanya oleh mode Pertahankan konten.`,
    pdfUnusedRemoved: (count: string) => `${count} objek yang tidak terpakai dihapus.`,
    pdfMetadataRemoved: "Metadata dokumen dihapus.",
    pdfNoJpeg:
      "Tidak ada gambar JPEG yang bisa dikompresi ulang, jadi sulit menghemat ukuran di sini. Kompresi visual bisa memperkecilnya, tetapi mengubah halaman menjadi gambar.",
    pdfPagesToPictures:
      "Halaman diubah menjadi gambar. Teks yang dapat dipilih, tautan, dan formulir tidak lagi tersedia.",
    resultPageCheck:
      "Hasilnya tidak lolos pemeriksaan jumlah halaman, sehingga dibuang.",
    mergePageCheck:
      "File gabungan tidak lolos pemeriksaan jumlah halaman, sehingga dibuang.",
    visualPageLimit: (max: string, total: string) =>
      `Kompresi visual mendukung hingga ${max} halaman per file. PDF ini memiliki ${total} halaman.`,
    progressStarting: "Memulai…",
    progressOptimizingPicture: (done: string, total: string) =>
      `Mengoptimalkan gambar ${done} dari ${total}`,
    progressOptimizing: "Mengoptimalkan…",
    progressRendering: (done: string, total: string) =>
      `Merender halaman ${done} dari ${total}`,
    progressBuilding: "Membuat PDF baru…",
    progressAdding: (name: string) => `Menambahkan ${name}`,
    progressSavingMerged: "Menyimpan PDF gabungan…",
    mergeTooBig: (total: string, limit: string) =>
      `Total ukuran file ${total}. Batasnya ${limit}, karena file gabungan dibuat di memori.`,
    mergeFileError: (name: string, reason: string) => `${name}: ${reason}`,
    mergeCouldNotCombine: "File tidak dapat digabungkan.",
    mergeCountMismatch: (name: string) =>
      `${name}: jumlah halaman tidak cocok, jadi penggabungan dihentikan.`,
    mergeFailed: "PDF tidak dapat digabungkan.",
  },

  results: {
    summary: (from: string, to: string, count: number) =>
      `${from} menjadi ${to} dari ${count} file.`,
    downloadAll: (count: number) => `Unduh semua (${count})`,
    downloadNote:
      "“Unduh semua” menyimpan file satu per satu. ZIP menyatukan semuanya dalam satu file. File yang tidak menjadi lebih kecil disimpan sebagai aslinya.",
    downloading: "Mengunduh…",
    downloadZip: "Unduh sebagai ZIP",
    recompressAll: (count: number) => `Kompres ulang semua (${count})`,
    zipping: "Membuat ZIP…",
    zipTooBig: (limit: string) =>
      `Total hasil melebihi ${limit}, terlalu besar untuk dibuat ZIP di browser. Gunakan “Unduh semua”.`,
    zipFailed: "ZIP tidak dapat dibuat. Coba “Unduh semua” sebagai gantinya.",
    sizeChange: (from: string, to: string) => `${from} menjadi ${to}`,
    larger: (percent: number) => `${percent}% lebih besar`,
    smaller: (percent: number) => `${percent}% lebih kecil`,
    keepOriginal: "Simpan yang asli",
    downloadCompressed: (name: string) => `Unduh ${name} hasil kompresi`,
  },

  imageTool: {
    dropTitle: "Letakkan gambar Anda di sini",
    dropFormats: (limit: string) =>
      `JPG, JPEG, PNG, WEBP, dan AVIF, hingga ${limit} per file`,
    supported: (formats: string) =>
      `Format yang didukung: ${formats}. File AVIF bisa dibaca dan dikonversi, tetapi tidak bisa disimpan sebagai AVIF.`,
    settingsTitle: "Pengaturan kompresi",
    preset: "Preset",
    quality: "Kualitas",
    qualityPng:
      "PNG disimpan tanpa kehilangan kualitas, jadi pengaturan kualitas tidak berlaku.",
    qualityOriginal:
      "Berlaku untuk JPG dan WEBP. File PNG selalu disimpan tanpa kehilangan kualitas.",
    qualityDefault:
      "Kualitas lebih tinggi menjaga lebih banyak detail dan menghasilkan file lebih besar.",
    resize: "Ubah ukuran",
    outputFormat: "Format output",
    jpegTransparency:
      "JPG tidak dapat mempertahankan transparansi. Gambar dengan area transparan akan dilaporkan, bukan diubah.",
    targetLabel: "Ukuran target dalam KB (opsional)",
    targetPlaceholder: "Contoh: 300",
    targetInvalid: (min: number) => `Isi minimal ${min} KB, atau biarkan kosong.`,
    targetPng:
      "Ukuran target tidak dapat dipakai dengan PNG tanpa kehilangan kualitas.",
    targetOriginal:
      "Hanya dipakai untuk JPG dan WEBP. File PNG tanpa kehilangan kualitas mengabaikannya.",
    targetDefault: "Kualitas disesuaikan agar mendekati ukuran ini.",
    shrinkLabel: "Perkecil dimensi jika perlu",
    shrinkHint: (minQuality: number, minEdge: number) =>
      `Hanya berlaku jika ukuran target diisi. Kualitas diturunkan lebih dulu, tetapi tidak pernah di bawah ${minQuality}%. Jika target belum tercapai, dimensi gambar diperkecil, dengan sisi terpanjang tidak kurang dari ${minEdge} px.`,
    processing: (current: number, total: number) =>
      `Memproses ${current} dari ${total}…`,
    compressIdle: "Kompres gambar",
    compressCount: (count: number) => `Kompres ${count} gambar`,
    resizedTo: (width: number, height: number) =>
      `Diubah ukurannya menjadi ${width} × ${height} px`,
    notSmaller: "File hasil kompresi tidak lebih kecil dari aslinya.",
    pngOptimized:
      "PNG ini sudah teroptimalkan dengan baik. Untuk file yang lebih kecil, pilih output WEBP atau JPG (JPG tidak dapat mempertahankan transparansi).",
    alreadyCompressed:
      "Gambar ini sudah terkompresi dengan baik. Coba preset Ukuran terkecil, opsi Ubah ukuran yang lebih kecil, atau isi ukuran target.",
    targetNotReached:
      "Ukuran target tidak tercapai. Ini hasil terkecil yang masih menjaga kualitas yang layak.",
    targetReached: "Ukuran target tercapai.",
    compareAria: (name: string) => `Bandingkan ${name}`,
    compareTitle: (name: string) => `Bandingkan: ${name}`,
    closeComparison: "Tutup perbandingan",
    compressedAlt: "Versi terkompresi",
    originalAlt: "Versi asli",
    comparisonPosition: "Posisi perbandingan",
    originalSize: (size: string) => `Asli, ${size}`,
    compressedSize: (size: string) => `Terkompresi, ${size}`,
  },

  pdfTool: {
    dropTitle: "Letakkan file PDF Anda di sini",
    dropFormats: (limit: string) => `PDF, hingga ${limit} per file`,
    settingsTitle: "Pengaturan kompresi",
    mode: "Mode",
    modeAria: "Mode kompresi",
    modeVisualHint:
      "Menggambar setiap halaman sebagai gambar lalu membuat PDF baru. Bisa memperkecil file secara signifikan.",
    modePreserveHint:
      "Mempertahankan teks, tautan, dan ukuran halaman. Gambar di dalam PDF dikompresi ulang.",
    level: "Tingkat",
    levelAria: "Tingkat kompresi",
    levelHint:
      "Rendah menjaga kualitas gambar lebih baik. Tinggi menghasilkan file lebih kecil.",
    visualDpi: "Resolusi untuk Kompresi visual",
    metadataLabel: "Hapus metadata dokumen",
    metadataHint:
      "Menghapus informasi tersembunyi di dalam PDF, seperti Judul, Penulis, Pembuat, dan tanggal. Opsi ini berlaku pada mode Pertahankan konten; jika dimatikan, metadata asli tetap ada di file hasil. Kompresi visual membuat PDF baru dari gambar halaman, sehingga metadata asli tidak ikut terbawa dan opsi ini tidak dapat diubah.",
    visualWarning:
      "Kompresi visual dapat mengubah halaman PDF menjadi gambar. Teks yang dapat dipilih, tautan, formulir, informasi aksesibilitas, dan elemen dokumen interaktif lainnya mungkin tidak dipertahankan.",
    fileOf: (current: number, total: number, label: string | null) =>
      `File ${current} dari ${total}${label ? `: ${label}` : ""}`,
    progress: "Progres kompresi PDF",
    confirmAria: "Konfirmasi Kompresi visual",
    confirmTitle: "Ubah halaman menjadi gambar?",
    confirmBody:
      "Hasilnya tidak memiliki teks yang dapat dipilih, tautan, atau formulir. File asli Anda tidak diubah.",
    continue: "Lanjutkan",
    reading: "Membaca file…",
    compressIdle: "Kompres PDF",
    compressCount: (count: number) => `Kompres ${count} PDF`,
    preview: "Pratinjau",
    previewAria: (name: string) => `Pratinjau ${name}`,
    notSmaller: "Hasilnya tidak lebih kecil dari file asli.",
    alreadyOptimized:
      "PDF ini sudah teroptimalkan dengan baik. Kompresi visual bisa memperkecilnya, tetapi mengubah halaman menjadi gambar.",
    negligible:
      "Hampir tidak ada yang dihemat. Kompresi visual bisa memperkecilnya, tetapi mengubah halaman menjadi gambar.",
  },

  pdfPreview: {
    title: (name: string) => `Pratinjau: ${name}`,
    version: "Versi",
    original: "Asli",
    compressed: "Terkompresi",
    close: "Tutup pratinjau",
    canvasAria: (page: number, total: number) => `Halaman ${page} dari ${total}`,
    pageError: "Halaman ini tidak dapat ditampilkan.",
    previous: "Halaman sebelumnya",
    next: "Halaman berikutnya",
    pageOf: (page: number, total: number) => `Halaman ${page} dari ${total}`,
  },

  mergeTool: {
    dropTitle: "Letakkan PDF yang ingin digabungkan",
    orderNote:
      "Halaman digabungkan sesuai urutan di atas. Seret file, atau gunakan tanda panah, untuk mengubah urutan.",
    skipped: (count: number) =>
      `${count} file yang tidak dapat dibaca akan dilewati.`,
    title: "Gabungkan",
    files: "File",
    pages: "Halaman",
    size: "Ukuran",
    outputName: "Nama file hasil",
    saveAs: (name: string) => `Akan disimpan sebagai ${name}`,
    tooBig: (total: string, limit: string) =>
      `Total file mencapai ${total}. Batasnya ${limit}, karena file gabungan dibuat di memori. Hapus beberapa file untuk melanjutkan.`,
    working: "Memproses…",
    progress: (label: string, current: number, total: number) =>
      `${label} (${current} dari ${total})`,
    progressAria: "Progres penggabungan PDF",
    reading: "Membaca file…",
    addAtLeast: (count: number) => `Tambahkan minimal ${count} PDF`,
    mergeCount: (count: number) => `Gabungkan ${count} PDF`,
    result: (name: string, files: number, pages: number, size: string) =>
      `${name}: ${files} file, ${pages} halaman, ${size}`,
    download: "Unduh",
    previewAria: "Pratinjau PDF gabungan",
    preview: "Pratinjau",
    note: "Halaman disalin apa adanya: teks tetap bisa dipilih dan ukuran halaman tidak berubah. Bookmark, kolom formulir, dan tautan ke halaman lain dalam file yang sama tidak ikut terbawa.",
  },

  idPhotoTool: {
    dropTitle: "Letakkan foto Anda di sini",
    dropFormats: (limit: string) =>
      `JPG, JPEG, PNG, WEBP, dan AVIF, hingga ${limit}`,
    previewAria:
      "Pratinjau pas foto. Seret untuk menggeser foto, atau pakai tombol panah. Tombol plus dan minus mengatur zoom.",
    dragHint: "Seret foto untuk mengatur posisi, lalu atur zoom dengan slider.",
    photoInfo: (name: string, width: number, height: number) =>
      `${name} · ${width} × ${height} px`,
    settingsTitle: "Pengaturan pas foto",
    size: "Ukuran potongan",
    zoom: "Zoom",
    resetPosition: "Atur ulang posisi",
    background: "Latar belakang",
    backgroundSoon: "Segera hadir",
    backgroundNote:
      "Mengganti warna latar belum tersedia. Untuk saat ini latar foto Anda tidak diubah.",
    backgroundOptions: {
      default: "Asli",
      red: "Merah",
      blue: "Biru",
      white: "Putih",
    },
    format: "Simpan sebagai",
    formatDefault: "Default",
    formatDefaultNote: (format: string) =>
      `Disimpan dalam format yang sama dengan foto Anda (${format}).`,
    formatDefaultFallback: (original: string) =>
      `Format ${original} tidak bisa disimpan ulang di sini, jadi hasilnya PNG tanpa kehilangan kualitas.`,
    jpgTransparency:
      "JPG tidak mendukung transparansi. Area transparan akan diisi putih.",
    outputInfo: (
      width: number,
      height: number,
      widthCm: number,
      heightCm: number,
      dpi: number,
    ) => `${width} × ${height} px (${widthCm} × ${heightCm} cm, ${dpi} DPI)`,
    printNote: (widthCm: number, heightCm: number) =>
      `PNG dan JPG disimpan dalam piksel tanpa info DPI di dalam file. Saat mencetak, atur ukuran cetak ${widthCm} × ${heightCm} cm di aplikasi cetak Anda.`,
    download: "Unduh pas foto",
    exporting: "Menyiapkan…",
    removePhoto: "Hapus foto",
    loadFailed:
      "Foto ini tidak dapat dibuka. File mungkin rusak, atau browser ini tidak mendukung formatnya.",
    exportFailed: "Pas foto tidak dapat dibuat. Coba lagi, atau pakai foto lain.",
  },

  history: {
    emptyTitle: "Belum ada riwayat",
    emptyBody:
      "Setelah Anda memproses file, nama, ukuran, dan tanggalnya akan muncul di sini. Isi file tidak pernah disimpan.",
    goToImage: "Buka Kompresor Gambar",
    stored: (count: number) => `${count} catatan tersimpan di perangkat ini`,
    clear: "Hapus riwayat",
    confirmClear: "Ya, hapus semua",
    format: "Format",
    originalSize: "Ukuran asli",
    outputSize: "Ukuran hasil",
    noOutput: "Tidak ada hasil",
    reduction: "Pengurangan",
    date: "Tanggal",
    deleteRecord: (name: string) => `Hapus catatan untuk ${name}`,
    stats: {
      title: (count: number) => `Statistik dari ${count} catatan terakhir`,
      saved: "Ruang dihemat",
      beforeAfter: (from: string, to: string) => `${from} menjadi ${to}`,
      reduction: "Rata-rata pengurangan",
      completed: "Berhasil diproses",
      breakdown: (image: number, pdf: number, merge: number) =>
        `Gambar ${image} · Kompresi PDF ${pdf} · Gabung PDF ${merge}`,
      failed: "Gagal",
      rule: "Penghematan hanya dihitung dari kompresi yang selesai. File yang hasilnya tidak lebih kecil dihitung 0, karena yang disimpan adalah file aslinya. Penggabungan PDF tidak dihitung sebagai penghematan.",
      legacy: (count: number) =>
        `${count} catatan lama, dari sebelum fitur statistik, tidak dihitung dalam penghematan.`,
    },
  },

  guide: {
    jumpTo: "Lompat ke bagian",
    sections: {
      intro: "Pengantar",
      privacy: "Privasi",
      image: "Kompresor Gambar",
      pdf: "Kompresor PDF",
      merge: "Penggabung PDF",
      limits: "Batas",
      faq: "Tanya jawab",
      support: "Support",
    },
    intro: {
      title: "Apa itu Privy?",
      body: "Privy adalah aplikasi untuk memperkecil ukuran gambar dan PDF, serta menggabungkan beberapa PDF menjadi satu. Semua pemrosesan berjalan di browser Anda, dan file Anda tidak diunggah ke server mana pun.",
      stepsTitle: "Mulai dalam empat langkah",
      steps: [
        "Pilih alat di sidebar: Kompresor Gambar, Kompresor PDF, atau Penggabung PDF.",
        "Tambahkan file dengan menyeretnya ke area unggah atau menelusuri perangkat Anda. Beberapa file bisa ditambahkan sekaligus.",
        "Atur pengaturan di panel kanan, lalu tekan tombol kompres atau gabungkan.",
        "Periksa hasilnya (bandingkan atau pratinjau), lalu unduh.",
      ],
      quickDrop:
        "Di halaman Ringkasan, file yang diseret ke area unggah langsung dikirim ke alat yang sesuai: gambar ke Kompresor Gambar, PDF ke Kompresor PDF.",
    },
    privacy: {
      title: "Privasi dan keamanan file",
      items: (maxRecords: number) => [
        {
          label: "Diproses lokal.",
          text: "Kompresi dan penggabungan berjalan di browser Anda. Privy tidak punya server yang menerima file, tidak ada akun, dan tidak ada analitik.",
        },
        {
          label: "Disimpan sementara di memori.",
          text: "File yang Anda pilih berada di memori browser sampai Anda menghapusnya dari daftar atau menutup tab. Pratinjau memakai tautan lokal sementara yang dicabut saat file dihapus.",
        },
        {
          label: "Yang disimpan di browser ini.",
          text: `Hanya pengaturan Anda (tema, bahasa, nilai bawaan) dan riwayat berisi nama file, format, ukuran, alat yang dipakai, status, dan tanggal, paling banyak ${maxRecords} catatan. Isi file dan pratinjau tidak pernah disimpan.`,
        },
        {
          label: "File asli tidak diubah.",
          text: "Hasil kompresi adalah file baru yang Anda unduh. File asli di perangkat Anda tidak disentuh.",
        },
      ],
      reminder:
        "Perlu diingat: file hasil unduhan ada di perangkat Anda seperti file lainnya, dan riwayat tetap memuat nama file sampai Anda menghapusnya di Pengaturan. Di komputer bersama, hapus riwayat setelah selesai.",
    },
    image: {
      title: "Kompresor Gambar",
      intro:
        "Memperkecil ukuran file JPG, JPEG, PNG, WEBP, dan AVIF. Hasilnya disimpan sebagai file baru dengan akhiran “-compressed”.",
      settingsTitle: "Pengaturan dan dampaknya",
      settings: (
        presets: { balanced: number; high: number; smallest: number },
        target: { minKb: number; minQuality: number; maxQuality: number },
      ) => [
        {
          label: "Preset",
          text: `Tiga titik awal kualitas: Seimbang (${presets.balanced}%), Kualitas tinggi (${presets.high}%), dan Ukuran terkecil (${presets.smallest}%). Menggeser slider kualitas mengubah preset menjadi kustom.`,
        },
        {
          label: "Kualitas",
          text: "Makin tinggi, makin banyak detail dan makin besar file. Hanya berlaku untuk JPG dan WEBP.",
        },
        {
          label: "Ubah ukuran",
          text: "Membatasi sisi terpanjang gambar (2560, 1920, atau 1280 px). Gambar yang sudah lebih kecil tidak diperbesar.",
        },
        {
          label: "Format output",
          text: "“Pertahankan format asli” menyimpan dengan format yang sama. Browser tidak bisa menyimpan AVIF, jadi AVIF otomatis menjadi WEBP. PNG selalu disimpan tanpa kehilangan kualitas, sehingga kualitas dan ukuran target tidak berlaku. JPG tidak bisa menyimpan transparansi: gambar dengan area transparan dilaporkan, bukan diubah.",
        },
        {
          label: "Ukuran target (opsional)",
          text: `Isi ukuran dalam KB (minimal ${target.minKb} KB) bila Anda butuh file mendekati ukuran tertentu. Privy mencari kualitas yang paling mendekati, di antara ${target.minQuality}% dan ${target.maxQuality}%. Hanya berlaku untuk JPG dan WEBP.`,
        },
      ],
      shrinkTitle: "Perkecil dimensi jika perlu",
      shrinkPoints: (minQuality: number, minEdge: number) => [
        "Hanya berlaku jika ukuran target diisi.",
        `Privy menurunkan kualitas lebih dulu, tetapi tidak pernah di bawah ${minQuality}%.`,
        `Jika target belum tercapai, dimensi diperkecil bertahap. Sisi terpanjang tidak akan lebih kecil dari ${minEdge} px.`,
        "Jika dimatikan, dimensi tidak diubah. Target mungkin tidak tercapai, dan Privy memberi tahu Anda.",
        "Konsekuensinya: gambar yang diperkecil kehilangan resolusi, dan itu tidak bisa dikembalikan dari file hasil. File asli Anda tetap utuh.",
      ],
      resultsTitle: "Membaca hasil",
      results: [
        "Tombol kompres hanya memproses file yang belum selesai, gagal, atau dibatalkan. Untuk memproses ulang semua file dengan pengaturan yang baru, pakai “Kompres ulang semua”.",
        "Lencana menunjukkan berapa persen file menjadi lebih kecil (atau lebih besar).",
        "Jika hasil tidak lebih kecil dari aslinya, Privy menandainya dan menyediakan tombol “Simpan yang asli”.",
        "Tombol bandingkan menampilkan versi asli dan hasil dalam satu gambar dengan penggeser.",
        "“Unduh semua” menyimpan file satu per satu. “Unduh sebagai ZIP” (untuk 2 file atau lebih) menyatukannya dalam satu file ZIP, selama totalnya masih di bawah batas. File yang tidak menjadi lebih kecil disimpan sebagai aslinya.",
      ],
    },
    pdf: {
      title: "Kompresor PDF",
      intro:
        "Memperkecil ukuran dokumen PDF dengan dua mode. Pilih sesuai apa yang perlu dipertahankan.",
      modesTitle: "Dua mode kompresi",
      preserveTitle: "Pertahankan konten",
      preserveSummary: "Cocok jika teks harus tetap bisa dipilih dan dicari.",
      preservePoints: (minKb: number, minSavingPercent: number) => [
        "Teks, tautan, dan ukuran halaman dipertahankan.",
        `Yang dikompresi ulang hanya gambar JPEG di dalam PDF, dan hanya gambar berukuran minimal ${minKb} KB yang hasilnya hemat sedikitnya ${minSavingPercent}%. Gambar dengan format lain dibiarkan.`,
        "Objek yang tidak terpakai di dalam file dihapus.",
        "Jika PDF tidak punya gambar JPEG (misalnya hanya teks), penghematannya kecil. Privy memberi tahu bila hampir tidak ada yang dihemat.",
      ],
      visualTitle: "Kompresi visual",
      visualSummary: "Cocok jika ukuran terkecil lebih penting daripada teks.",
      visualPoints: (maxPages: number) => [
        "Setiap halaman digambar sebagai gambar JPEG lalu disusun menjadi PDF baru, sehingga ukuran bisa mengecil banyak.",
        "Konsekuensinya: teks tidak lagi bisa dipilih atau dicari, dan tautan, formulir, serta informasi aksesibilitas tidak dipertahankan. Privy meminta konfirmasi sebelum memulai.",
        "Resolusi bisa dipilih: 72, 100, 150, atau 200 DPI. Makin tinggi, makin tajam dan makin besar file.",
        `Batasnya ${maxPages} halaman per file. Halaman yang sangat besar digambar lebih kecil agar memori tetap aman.`,
      ],
      levelTitle: "Tingkat kompresi",
      levelText: (
        low: { quality: number; edge: number },
        medium: { quality: number; edge: number },
        high: { quality: number; edge: number },
      ) =>
        `Rendah: kualitas gambar ${low.quality}%, sisi terpanjang gambar maksimal ${low.edge} px. Sedang: ${medium.quality}% dan ${medium.edge} px. Tinggi: ${high.quality}% dan ${high.edge} px. Pada Kompresi visual, tingkat menentukan kualitas JPEG tiap halaman.`,
      metadataTitle: "Hapus metadata dokumen",
      metadataPoints: [
        "Metadata adalah informasi tersembunyi di dalam PDF, seperti Judul, Penulis, Pembuat, dan tanggal. Informasi ini sering tersimpan tanpa Anda sadari.",
        "Pertahankan konten: jika dicentang (bawaan), informasi dokumen dan metadata XMP dihapus. Jika tidak dicentang, metadata asli tetap ada di hasil, dan Privy tidak menambahkan namanya sendiri.",
        "Kompresi visual: PDF dibuat baru dari gambar halaman, sehingga metadata asli tidak ikut terbawa. Karena itu opsi ini dinonaktifkan di mode tersebut.",
        "Yang tidak terhapus: isi halaman itu sendiri, termasuk teks atau gambar yang memuat nama atau data pribadi.",
      ],
      safety:
        "Pemeriksaan keamanan: hasil kompresi harus punya jumlah halaman yang sama dengan aslinya. Jika tidak, hasilnya dibuang dan Anda diberi tahu. PDF yang dilindungi kata sandi tidak diproses; hapus kata sandinya di aplikasi PDF Anda lebih dulu.",
      resultsTitle: "Membaca hasil",
      results: [
        "Tombol kompres hanya memproses file yang belum selesai, gagal, atau dibatalkan, sama seperti di Kompresor Gambar. File yang gagal saat dikompres bisa dicoba lagi tanpa menambahkannya ulang.",
        "Pratinjau menampilkan halaman asli dan hasil kompresi secara lokal, satu halaman demi satu halaman.",
        "Jika hasil tidak lebih kecil, tersedia tombol “Simpan yang asli”.",
        "“Unduh semua” dan “Unduh sebagai ZIP” bekerja seperti di Kompresor Gambar.",
      ],
    },
    merge: {
      title: "Penggabung PDF",
      intro: "Menggabungkan beberapa PDF menjadi satu file.",
      steps: (minFiles: number) => [
        `Tambahkan minimal ${minFiles} PDF.`,
        "Atur urutan dengan menyeret file atau memakai tanda panah. Halaman digabungkan sesuai urutan daftar.",
        "Ketik nama file hasil. Ekstensi .pdf ditambahkan otomatis dan karakter yang tidak diizinkan dihapus.",
        "Tekan Gabungkan, lalu pratinjau dan unduh.",
      ],
      pointsTitle: "Yang perlu diketahui",
      points: (maxMb: number) => [
        "Halaman disalin apa adanya: teks tetap bisa dipilih dan ukuran halaman tidak berubah.",
        "Bookmark, kolom formulir, dan tautan ke halaman lain dalam file yang sama tidak ikut terbawa.",
        "File gabungan tidak membawa metadata dokumen dari file sumber.",
        "PDF yang tidak bisa dibaca (berkata sandi atau rusak) dilewati dan diberi tanda.",
        `Total ukuran semua file paling banyak ${maxMb} MB, karena hasil dibuat di memori.`,
        "Jumlah halaman hasil diperiksa harus sama dengan jumlah halaman semua file sumber. Jika tidak, hasil dibuang.",
      ],
    },
    limits: {
      title: "Batas yang berlaku",
      rows: (v: {
        imageMb: number;
        pdfMb: number;
        files: number;
        mergeMb: number;
        mergeMin: number;
        zipMb: number;
        visualPages: number;
        minTargetKb: number;
        history: number;
      }) => [
        { label: "Ukuran gambar", value: `${v.imageMb} MB per file` },
        { label: "Ukuran PDF", value: `${v.pdfMb} MB per file` },
        { label: "Jumlah file", value: `${v.files} file per halaman` },
        {
          label: "Penggabung PDF",
          value: `total ${v.mergeMb} MB, minimal ${v.mergeMin} file`,
        },
        { label: "Unduh sebagai ZIP", value: `total hasil ${v.zipMb} MB` },
        { label: "Kompresi visual", value: `${v.visualPages} halaman per file` },
        { label: "Ukuran target gambar", value: `minimal ${v.minTargetKb} KB` },
        { label: "Riwayat", value: `${v.history} catatan terakhir` },
      ],
      note: "File yang melampaui batas ditolak, dan alasannya ditampilkan di atas daftar file.",
    },
    support: {
      title: "Support",
      intro:
        "Privy dikembangkan dan dirawat oleh pemiliknya secara mandiri. Jika aplikasi ini berguna, Anda bisa mendukung pengembangannya atau membantu dengan melaporkan bug dan memberi masukan.",
      ownerLabel: "Pemilik aplikasi",
      donateTitle: "Dukung pengembangan",
      donateText: "Donasi bersifat sukarela dan dilakukan lewat halaman Sociabuzz milik pemilik aplikasi.",
      donateButton: "Donasi lewat Sociabuzz",
      feedbackTitle: "Masukan dan laporan bug",
      feedbackText:
        "Menemukan bug atau punya saran? Ceritakan apa yang terjadi, langkah yang Anda lakukan, jenis dan ukuran file, serta browser yang dipakai.",
      feedbackButton: "Isi formulir masukan",
      feedbackSoon: "Formulir masukan akan segera tersedia.",
      feedbackPrivacy:
        "Jangan menempelkan atau melampirkan isi file pribadi Anda di formulir. Cukup jelaskan masalahnya.",
      newTab: "(dibuka di tab baru)",
      externalNote:
        "Tombol di atas membuka situs lain di tab baru. Privy tidak mengirim file Anda ke sana; yang terkirim lewat formulir hanyalah apa yang Anda ketik sendiri.",
    },
    faq: {
      title: "Tanya jawab",
      items: [
        {
          q: "Mengapa hasil kompresi tidak lebih kecil?",
          a: "File mungkin sudah dioptimalkan. Untuk gambar, coba preset Ukuran terkecil, opsi Ubah ukuran yang lebih kecil, atau isi ukuran target. Untuk PDF, mode Pertahankan konten hanya mengompresi ulang gambar JPEG; Kompresi visual bisa lebih kecil tetapi mengubah halaman menjadi gambar.",
        },
        {
          q: "Apakah file asli saya diubah?",
          a: "Tidak. Hasil selalu berupa file baru yang Anda unduh.",
        },
        {
          q: "Apa yang terjadi jika saya menutup tab?",
          a: "Daftar file dan hasil yang ada di memori hilang. Pengaturan dan riwayat tetap tersimpan di browser ini. Jika proses masih berjalan atau hasil belum diunduh, browser akan meminta konfirmasi lebih dulu (teks konfirmasinya dibuat oleh browser).",
        },
        {
          q: "Mengapa file saya ditolak atau dilewati?",
          a: "File harus berupa gambar atau PDF yang asli dan berada di bawah batas ukuran. PDF berkata sandi atau rusak tidak dapat diproses. Alasannya ditampilkan pada file yang bersangkutan.",
        },
        {
          q: "Bagaimana statistik di Riwayat dihitung?",
          a: "Dari catatan riwayat yang tersimpan (maksimal 200 terakhir), seluruhnya di browser Anda. Ringkasan singkatnya juga tampil di halaman Ringkasan. Penghematan hanya dihitung dari kompresi yang selesai, dan file yang hasilnya tidak lebih kecil dihitung 0. Catatan lama dari sebelum fitur ini tidak ikut dalam penghematan.",
        },
      ],
    },
  },

  nav: {
    main: "Navigasi utama",
    menuTitle: "Menu navigasi",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu",
    filesStayOnDevice: "File tetap di perangkat ini",
    // Judul bagian
    workspace: "Ruang kerja",
    other: "Lainnya",
    // Menu
    overview: "Ringkasan",
    imageCompressor: "Kompresor Gambar",
    pdfTools: "Alat PDF",
    pdfCompressor: "Kompresor PDF",
    pdfMerger: "Penggabung PDF",
    idPhoto: "Pas Foto",
    guide: "Panduan",
    history: "Riwayat",
    settings: "Pengaturan",
  },

  pages: {
    image: {
      title: "Kompresor Gambar",
      description: "Perkecil ukuran gambar tanpa keluar dari browser Anda.",
    },
    pdfCompress: {
      title: "Kompresor PDF",
      description: "Perkecil ukuran dokumen PDF langsung di perangkat Anda.",
    },
    pdfMerge: {
      title: "Penggabung PDF",
      description: "Gabungkan beberapa file PDF menjadi satu dokumen.",
    },
    idPhoto: {
      title: "Pas Foto",
      description: "Potong foto menjadi pas foto 3x4 atau 4x6 langsung di browser Anda.",
    },
    history: {
      title: "Riwayat",
      description: "File yang pernah Anda proses di perangkat ini.",
    },
    guide: {
      title: "Panduan",
      description: "Cara memakai Privy, cara kerja tiap alat, dan bagaimana file Anda dijaga.",
    },
    settings: {
      title: "Pengaturan",
      description: "Tampilan, bahasa, nilai bawaan, penyimpanan, dan privasi.",
    },
  },

  privacyStatus: {
    title: "Hanya lokal",
    body: "Gambar dan PDF diproses di browser Anda dan tidak pernah diunggah. Privy tidak punya server yang menerima file Anda.",
  },

  // Label pilihan (dropdown dan tombol pilihan). Kuncinya adalah nilai yang disimpan.
  options: {
    theme: { light: "Terang", dark: "Gelap", system: "Sistem" },
    imageFormat: {
      original: "Pertahankan format asli",
      jpeg: "JPG",
      png: "PNG",
      webp: "WEBP",
    },
    imageResize: {
      original: "Pertahankan ukuran asli",
      "2560": "Maks. 2560 px",
      "1920": "Maks. 1920 px",
      "1280": "Maks. 1280 px",
    },
    imagePreset: {
      balanced: "Seimbang",
      high: "Kualitas tinggi",
      smallest: "Ukuran terkecil",
    },
    pdfMode: { preserve: "Pertahankan konten", visual: "Kompresi visual" },
    pdfLevel: { low: "Rendah", medium: "Sedang", high: "Tinggi" },
    pdfDpi: {
      "72": "72 DPI (terkecil)",
      "100": "100 DPI",
      "150": "150 DPI (seimbang)",
      "200": "200 DPI (tertajam)",
    },
  },

  settings: {
    appearance: {
      title: "Tampilan & bahasa",
      theme: "Tema",
      language: "Bahasa antarmuka",
    },
    image: {
      title: "Preferensi gambar",
      description:
        "Nilai awal untuk halaman Kompresor Gambar. Anda tetap bisa mengubahnya di sana untuk setiap kelompok file.",
      quality: "Kualitas bawaan",
      outputFormat: "Format output bawaan",
      resize: "Ubah ukuran bawaan",
    },
    pdf: {
      title: "Preferensi PDF",
      description:
        "Nilai awal untuk halaman Kompresor PDF. Anda tetap bisa mengubahnya di sana untuk setiap kelompok file.",
      mode: "Mode kompresi bawaan",
      level: "Tingkat kompresi bawaan",
      visualDpi: "Resolusi bawaan untuk Kompresi visual",
    },
    storage: {
      title: "Penyimpanan",
      description: "Semua data di bawah ini hanya disimpan di browser ini.",
      history: "Riwayat pemrosesan",
      records: (count: number) => `${count} catatan`,
      clearHistory: "Hapus riwayat",
      confirmClearHistory: "Ya, hapus riwayat",
      preferences: "Preferensi",
      preferencesHint:
        "Kembalikan semua pengaturan, termasuk tema dan bahasa, ke nilai bawaan.",
      clearPreferences: "Reset preferensi",
      confirmClearPreferences: "Ya, reset preferensi",
    },
    privacy: {
      title: "Privasi",
      localLabel: "Pemrosesan lokal.",
      local:
        "Privy berjalan di browser Anda. Tidak ada server yang menerima file Anda, dan tidak ada akun maupun analitik.",
      memoryLabel: "Memori sementara.",
      memory:
        "File yang Anda pilih berada di memori browser dan dilepas saat Anda menghapusnya atau menutup tab. Pratinjau gambar memakai tautan lokal sementara yang dicabut saat file dihapus.",
      storedLabel: "Yang disimpan.",
      stored:
        "Hanya pengaturan Anda dan riwayat berisi nama file, format, ukuran, alat yang dipakai, dan tanggal. Isi file dan pratinjau tidak pernah disimpan.",
      statusLabel: "Status saat ini.",
      status:
        "Kompresi gambar, kompresi PDF, dan Penggabung PDF berjalan di browser Anda dan tidak mengunggah file ke server.",
    },
    about: {
      title: "Tentang Privy",
      name: "Nama",
      tagline: "Slogan",
      taglineValue: "File Anda. Privasi Anda.",
      version: "Versi",
      builtWith: "Dibangun dengan",
      builtWithValue: "Next.js, React, TypeScript, Tailwind CSS",
    },
  },
};

export type Messages = typeof id;
