export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_nusantara_valley_1798193516255.jpg',
  waterfall: '/src/assets/images/dest_air_terjun_1798193513884.jpg',
  camping: '/src/assets/images/dest_camping_ground_1798193516082.jpg',
  culinary: '/src/assets/images/dest_wisata_kuliner_1798193517321.jpg',
  viewpoint: '/src/assets/images/dest_spot_foto_alam_1798193516523.jpg',
  culture: '/src/assets/images/gallery_budaya_nusantara_1798193516726.jpg',
} as const;

export const DEFAULT_SETTINGS = {
  key: 'main',
  siteName: 'Desa Wisata Nusantara',
  tagline: 'Harmoni Alam, Budaya, dan Keramahan Lokal di Pegunungan Nusantara',
  heroTitle: 'Jelajahi Keindahan Alam dan Budaya Nusantara',
  heroSubtitle:
    'Rasakan ketenangan lembah berkabut, kesegaran air terjun alami, perkemahan pinus, sajian kuliner tradisional, serta kehangatan budaya warga lokal yang lestari.',
  heroImageUrl: GENERATED_IMAGES.hero,
  address:
    'Jl. Raya Lembah Hijau No. 18, Desa Nusantara, Kecamatan Cijeruk, Kabupaten Bogor, Jawa Barat 16740',
  latitude: '-6.6841',
  longitude: '106.7997',
  googleMapsEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=106.7697%2C-6.7141%2C106.8297%2C-6.6541&layer=mapnik&marker=-6.6841%2C106.7997',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=-6.6841,106.7997',
  whatsappNumber: '6281234567890',
  email: 'halo@desawisatanusantara.id',
  phone: '+62 812-3456-7890',
  operatingHours: 'Setiap Hari · 07.00 – 17.30 WIB',
  instagramUrl: 'https://instagram.com/desawisatanusantara',
  facebookUrl: 'https://facebook.com/desawisatanusantara',
  tiktokUrl: 'https://tiktok.com/@desawisatanusantara',
  youtubeUrl: 'https://youtube.com/@desawisatanusantara',
};

export const DEFAULT_ABOUT_PAGE = {
  slug: 'tentang-kami',
  title: 'Menjaga Warisan Alam dan Budaya Nusantara',
  subtitle:
    'Desa Wisata Nusantara adalah ruang ekowisata berbasis masyarakat yang memadukan kelestarian hutan pegunungan, pertanian terasering, dan kearifan lokal lintas generasi.',
  profileText:
    'Terletak di ketinggian 850 meter di atas permukaan laut, Desa Wisata Nusantara menghadirkan suasana pedesaan Indonesia yang sejuk dan asri. Seluruh destinasi dikelola langsung oleh Badan Usaha Milik Desa (BUMDes) bersama Kelompok Sadar Wisata (Pokdarwis) sehingga setiap kunjungan memberi manfaat ekonomi langsung bagi warga lokal.\n\nDengan lanskap sawah terasering, hutan pinus yang terawat, sumber mata air pegunungan, serta tradisi gotong royong yang masih kental, desa kami dirancang untuk wisatawan yang mencari ketenangan, edukasi alam, maupun pengalaman budaya autentik.',
  historyText:
    'Berawal dari perkampungan agraris pada dekade 1970-an, warga desa secara swadaya menanam ribuan pohon bambu dan menjaga mata air Curug Tirta Lestari sebagai sumber irigasi sawah. Pada tahun 2018, generasi muda desa membentuk Pokdarwis Nusantara untuk menata jalur trekking ramah lingkungan dan membuka gazebo kuliner rumahan.\n\nSeiring waktu, Desa Wisata Nusantara berkembang menjadi destinasi ekowisata unggulan tanpa meninggalkan nilai asli desa: arsitektur bambu alami, pengolahan sampah organik terpadu, dan pelestarian kerajinan batik serta anyaman tangan.',
  visionText:
    'Menjadi desa wisata percontohan berbasis ekowisata berkelanjutan yang memuliakan alam, melestarikan budaya lokal, dan meningkatkan kesejahteraan masyarakat secara merata.',
  missionItems: [
    'Mengelola potensi alam secara bertanggung jawab dengan prinsip zero-waste dan konservasi mata air.',
    'Menyediakan layanan wisata yang aman, ramah keluarga, bersih, serta mengedepankan keramahan warga desa.',
    'Memberdayakan pelaku UMKM lokal melalui kuliner tradisional, kerajinan tangan, dan homestay berbasis masyarakat.',
    'Melestarikan seni, tradisi, dan arsitektur bambu Nusantara sebagai media edukasi bagi generasi mendatang.',
  ],
  uniquenessItems: [
    {
      title: 'Konservasi Berbasis Warga',
      description:
        'Setiap tiket masuk dialokasikan langsung untuk perawatan hutan bambu, pembersihan sungai, dan pembinaan pemuda desa.',
    },
    {
      title: 'Arsitektur Bambu Alami',
      description:
        'Gazebo kuliner, dermaga pandang, dan balai pertemuan dibangun menggunakan bambu lokal agar menyatu dengan kontur lembah.',
    },
    {
      title: 'Kuliner Dari Kebun Sendiri',
      description:
        'Bahan nasi liwet, sayuran segar, kopi pegunungan, dan teh herbal dipetik langsung dari kebun organik petani desa setiap pagi.',
    },
    {
      title: 'Edukasi Budaya Autentik',
      description:
        'Pengunjung dapat mengikuti lokakarya membatik pewarna alam, menganyam keranjang bambu, hingga belajar bertani terasering.',
    },
  ],
  potentialsText:
    'Selain empat destinasi utama, Desa Wisata Nusantara memiliki potensi besar pada sektor agrowisata kopi lereng gunung, produksi madu hutan murni, pengembangan jalur sepeda lintas bukit, serta paket live-in edukasi budaya bagi sekolah dan komunitas.',
  heroImageUrl: GENERATED_IMAGES.culture,
  stats: [
    { label: 'Ketinggian Wilayah', value: '850 mdpl' },
    { label: 'Keluarga Terlibat', value: '140+ KK' },
    { label: 'Luas Kawasan Hijau', value: '42 Hektare' },
    { label: 'Tahun Berdiri', value: '2018' },
  ],
};

export const DEFAULT_DESTINATIONS = [
  {
    slug: 'air-terjun-tirta-lestari',
    name: 'Air Terjun Tirta Lestari',
    category: 'Air Terjun',
    shortDescription:
      'Curug alami berair jernih kebiruan yang dikelilingi tebing basal berlumut dan hutan pakis tropis yang sejuk.',
    description:
      'Air Terjun Tirta Lestari adalah ikon utama Desa Wisata Nusantara dengan ketinggian jatuh air mencapai 28 meter. Aliran air yang bersumber langsung dari hutan lindung membentuk kolam alami berwarna hijau zamrud yang jernih dan menyegarkan.\n\nAkses menuju lokasi ditempuh melalui jalur setapak batu alam sepanjang 600 meter dari area parkir utama. Di sepanjang jalur, pengunjung dapat menikmati rindangnya pepohonan tropis, gemericik sungai kecil, serta udara pegunungan yang bersih. Area ini dilengkapi gazebo istirahat, ruang bilas bersih, serta pos pemandu lokal untuk memastikan kenyamanan dan keamanan setiap wisatawan.',
    location: 'Dusun Rimba Utara · 600m dari Pos Utama',
    ticketPrice: 25000,
    ticketNote: 'Termasuk asuransi wisata & akses ruang bilas',
    operatingHours: '07.00 – 16.30 WIB',
    imageUrl: GENERATED_IMAGES.waterfall,
    facilities: ['Area Parkir', 'Jalur Trekking Aman', 'Gazebo Istirahat', 'Ruang Bilas', 'Toilet Bersih', 'Pemandu Lokal'],
    tips: 'Gunakan alas kaki anti-selip karena jalur batu bisa lembap di pagi hari. Waktu terbaik berkunjung adalah pukul 07.30 – 10.00 WIB saat sinar matahari menembus kanopi hutan.',
    latitude: '-6.6820',
    longitude: '106.7985',
    isFeatured: true,
    status: 'published',
    sortOrder: 1,
    viewCount: 1240,
  },
  {
    slug: 'camping-ground-pinus-merdeka',
    name: 'Camping Ground Pinus',
    category: 'Camping Ground',
    shortDescription:
      'Hamparan rumput hijau di tengah hutan pinus dengan tenda glamping kanvas menghadap kabut pagi pegunungan.',
    description:
      'Camping Ground Pinus menawarkan pengalaman menginap menyatu dengan alam di ketinggian 900 mdpl. Tersedia area tenda mandiri bagi pendaki maupun paket glamping kanvas yang telah dilengkapi matras hangat, dek kayu, lampu taman tenaga surya, dan akses sarapan pagi tradisional.\n\nSaat malam tiba, suasana tenang berpadu langit berbintang dan udara sejuk pegunungan. Di pagi hari, pengunjung akan disambut gulungan kabut tipis yang melintasi punggung bukit hijau tepat di depan teras tenda.',
    location: 'Bukit Pinus Timur · 1,2 km dari Balai Desa',
    ticketPrice: 45000,
    ticketNote: 'Tiket area kemah per malam (sewa tenda tersedia mulai Rp 150.000)',
    operatingHours: 'Check-in 13.00 · Area Terbuka 24 Jam',
    imageUrl: GENERATED_IMAGES.camping,
    facilities: ['Area Glamping', 'Dek Kayu', 'Colokan Listrik', 'Kamar Mandi Air Hangat', 'Api Unggun Komunal', 'Musala'],
    tips: 'Suhu malam hari dapat turun hingga 16°C. Bawalah jaket hangat dan pesan paket sarapan liwet pagi sehari sebelumnya melalui admin desa.',
    latitude: '-6.6858',
    longitude: '106.8032',
    isFeatured: true,
    status: 'published',
    sortOrder: 2,
    viewCount: 985,
  },
  {
    slug: 'wisata-kuliner-saung-sawah',
    name: 'Wisata Kuliner Saung Sawah',
    category: 'Wisata Kuliner',
    shortDescription:
      'Santap siang nasi liwet, sate rempah, dan teh herbal di gazebo bambu terbuka dengan panorama sawah terasering.',
    description:
      'Wisata Kuliner Saung Sawah merayakan cita rasa asli pedesaan Nusantara yang dimasak menggunakan kayu bakar dan bumbu kebun segar. Menu andalan kami mencakup nasi liwet kastrol beraroma serai, sate ayam lilit rempah, tempe mendoan hangat, lalapan organik petik pagi, sambal dadak terasi, serta teh jahe serai dalam teko tanah liat.\n\nSeluruh hidangan disajikan di atas daun pisang segar di dalam saung-saung bambu berdesain terbuka yang langsung menghadap bentangan sawah hijau dan siluet pegunungan.',
    location: 'Terasering Tengah · 200m dari Gerbang Desa',
    ticketPrice: 15000,
    ticketNote: 'Voucher selamat datang (dapat ditukar minuman herbal); paket makan mulai Rp 35.000',
    operatingHours: '08.00 – 19.00 WIB',
    imageUrl: GENERATED_IMAGES.culinary,
    facilities: ['Saung Bambu Keluarga', 'Dapur Halal', 'Menu Vegetarian', 'Wi-Fi Area', 'Area Bermain Anak', 'Parkir Luas'],
    tips: 'Untuk rombongan di atas 10 orang, lakukan pemesanan awal via WhatsApp agar hidangan nasi liwet dapat disiapkan hangat tepat saat kedatangan.',
    latitude: '-6.6845',
    longitude: '106.7972',
    isFeatured: true,
    status: 'published',
    sortOrder: 3,
    viewCount: 1120,
  },
  {
    slug: 'spot-foto-alam-anjungan-senja',
    name: 'Spot Foto Alam Anjungan Senja',
    category: 'Spot Foto Alam',
    shortDescription:
      'Dek kayu arsitektural minimalis di tepi tebing hijau yang menyuguhkan panorama berlapis lembah dan matahari terbenam.',
    description:
      'Anjungan Senja dirancang sebagai titik pandang utama untuk menikmati keindahan geografis Desa Wisata Nusantara secara utuh. Dek kayu jati dan pagar baja ramping berpadu harmonis dengan alam sekitar tanpa merusak lanskap asli perbukitan.\n\nDari ketinggian ini, pengunjung dapat menyaksikan hamparan sawah terasering, alur sungai di dasar lembah, dan deretan gunung berkabut yang berubah warna menjadi keemasan saat matahari terbit maupun terbenam. Tersedia layanan fotografer lokal bagi pengunjung yang menginginkan dokumentasi keluarga berkualitas.',
    location: 'Puncak Lembah Barat · 800m dari Balai Desa',
    ticketPrice: 20000,
    ticketNote: 'Akses penuh seluruh anjungan foto sepanjang hari',
    operatingHours: '05.30 – 18.00 WIB',
    imageUrl: GENERATED_IMAGES.viewpoint,
    facilities: ['Dek Pandang Kayu', 'Bangku Santai', 'Jasa Fotografer Lokal', 'Kios Kopi Lereng', 'Toilet Umum'],
    tips: 'Datang antara pukul 05.45 – 07.00 WIB untuk kabut lembah dramatis, atau pukul 16.30 – 17.45 WIB untuk pencahayaan keemasan terbaik.',
    latitude: '-6.6812',
    longitude: '106.7950',
    isFeatured: true,
    status: 'published',
    sortOrder: 4,
    viewCount: 1380,
  },
];

export const DEFAULT_GALLERIES = [
  {
    title: 'Panorama Terasering Pagi',
    caption: 'Kabut tipis menyelimuti perbukitan sawah dan permukiman kayu Desa Wisata Nusantara saat fajar menyingsing.',
    category: 'Alam',
    imageUrl: GENERATED_IMAGES.hero,
    photographer: 'Tim Dokumentasi Desa',
    isFeatured: true,
    status: 'published',
    sortOrder: 1,
  },
  {
    title: 'Kesegaran Air Terjun Tirta Lestari',
    caption: 'Aliran air pegunungan yang jernih jatuh tenang ke kolam alami di tengah rimbun hutan pakis.',
    category: 'Destinasi',
    imageUrl: GENERATED_IMAGES.waterfall,
    photographer: 'Raka Pratama',
    isFeatured: true,
    status: 'published',
    sortOrder: 2,
  },
  {
    title: 'Pagi di Area Camping Pinus',
    caption: 'Tenda kanvas bernuansa krem di atas rumput segar dengan latar punggung bukit berkabut.',
    category: 'Destinasi',
    imageUrl: GENERATED_IMAGES.camping,
    photographer: 'Nadia Kusuma',
    isFeatured: true,
    status: 'published',
    sortOrder: 3,
  },
  {
    title: 'Sajian Nasi Liwet Saung Sawah',
    caption: 'Hidangan tradisional lengkap disajikan hangat di atas daun pisang menghadap hamparan sawah.',
    category: 'Kuliner',
    imageUrl: GENERATED_IMAGES.culinary,
    photographer: 'Tim Dokumentasi Desa',
    isFeatured: true,
    status: 'published',
    sortOrder: 4,
  },
  {
    title: 'Anjungan Senja di Atas Lembah',
    caption: 'Ruang pandang kayu minimalis yang menghadap berlapis perbukitan hijau saat cahaya keemasan.',
    category: 'Alam',
    imageUrl: GENERATED_IMAGES.viewpoint,
    photographer: 'Damar Wijaya',
    isFeatured: true,
    status: 'published',
    sortOrder: 5,
  },
  {
    title: 'Halaman Budaya & Batik Alami',
    caption: 'Paviliun bambu serta kain batik pewarna alami karya pengrajin perempuan Desa Nusantara.',
    category: 'Budaya',
    imageUrl: GENERATED_IMAGES.culture,
    photographer: 'Sinta Maharani',
    isFeatured: true,
    status: 'published',
    sortOrder: 6,
  },
];

export const DEFAULT_VIDEOS = [
  {
    title: 'Pesona Alam Desa Wisata Nusantara',
    description:
      'Cuplikan sinematik perjalanan seharian menikmati terasering pagi, Air Terjun Tirta Lestari, hingga hangatnya kuliner Saung Sawah.',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    youtubeId: 'aqz-KE-bpKQ',
    thumbnailUrl: GENERATED_IMAGES.hero,
    duration: '04:18',
    category: 'Promosi',
    isFeatured: true,
    status: 'published',
  },
  {
    title: 'Pengalaman Glamping di Hutan Pinus',
    description:
      'Panduan lengkap berkemah nyaman bersama keluarga di kawasan Camping Ground Pinus lengkap dengan fasilitas dan rute menuju lokasi.',
    youtubeUrl: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
    youtubeId: 'ScMzIvxBSi4',
    thumbnailUrl: GENERATED_IMAGES.camping,
    duration: '03:42',
    category: 'Panduan',
    isFeatured: false,
    status: 'published',
  },
  {
    title: 'Jejak Rasa & Budaya Lokal',
    description:
      'Mengenal proses memasak nasi liwet tradisional dan lokakarya membatik pewarna alam bersama pengrajin Desa Nusantara.',
    youtubeUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    youtubeId: 'jNQXAC9IVRw',
    thumbnailUrl: GENERATED_IMAGES.culture,
    duration: '05:05',
    category: 'Budaya',
    isFeatured: false,
    status: 'published',
  },
];

export const DEFAULT_TESTIMONIALS = [
  {
    visitorName: 'Budi Santoso',
    origin: 'Jakarta Selatan',
    role: 'Wisatawan Keluarga',
    quote:
      'Air terjunnya sangat bersih dan jalur jalan kakinya aman untuk anak-anak. Makan siang nasi liwet di saung bambu sambil memandang sawah benar-benar membuat pikiran segar kembali.',
    rating: 5,
    status: 'published',
  },
  {
    visitorName: 'Rina Puspita',
    origin: 'Bandung',
    role: 'Fotografer Alam',
    quote:
      'Pemandangan dari Anjungan Senja saat matahari terbit luar biasa tenang. Pengelolaan desanya rapi, warganya ramah, dan arsitektur bambunya menyatu indah dengan alam.',
    rating: 5,
    status: 'published',
  },
  {
    visitorName: 'Arif Rahman',
    origin: 'Yogyakarta',
    role: 'Koordinator Komunitas',
    quote:
      'Kami mengadakan kegiatan camping dua hari bersama 24 peserta. Fasilitas glamping terawat, kamar mandi bersih, dan paket sarapan lokalnya sangat memuaskan.',
    rating: 5,
    status: 'published',
  },
];

export const DEFAULT_PAYMENT_METHODS = [
  {
    name: 'QRIS Desa Wisata Nusantara',
    type: 'qris',
    providerName: 'QRIS / E-Wallet & Mobile Banking',
    accountNumber: 'ID102500884412',
    accountName: 'BUMDes Wisata Nusantara',
    barcodeImageUrl: '',
    qrPayload: 'DESA-WISATA-NUSANTARA|NMID:ID102500884412|MERCHANT:BUMDES-WISATA-NUSANTARA',
    instructions:
      'Pindai kode barcode QRIS menggunakan aplikasi mobile banking atau e-wallet pilihan Anda (BCA, Mandiri, BRI, GoPay, OVO, Dana, ShopeePay), lalu masukkan nominal sesuai total tagihan.',
    isActive: true,
    sortOrder: 1,
  },
  {
    name: 'Transfer Bank BRI',
    type: 'bank_transfer',
    providerName: 'Bank BRI',
    accountNumber: '034201001829301',
    accountName: 'BUMDes Desa Wisata Nusantara',
    barcodeImageUrl: '',
    qrPayload: '',
    instructions:
      'Transfer tepat sesuai nominal total tagihan melalui ATM, Internet Banking, atau BRImo. Setelah transfer berhasil, unggah bukti pembayaran agar admin segera memverifikasi tiket Anda.',
    isActive: true,
    sortOrder: 2,
  },
  {
    name: 'Transfer Bank BCA',
    type: 'bank_transfer',
    providerName: 'Bank BCA',
    accountNumber: '7410889234',
    accountName: 'BUMDes Desa Wisata Nusantara',
    barcodeImageUrl: '',
    qrPayload: '',
    instructions:
      'Lakukan transfer ke rekening BCA di atas sesuai total tagihan, cantumkan kode pesanan pada berita transfer, lalu unggah foto atau tangkapan layar bukti transfer.',
    isActive: true,
    sortOrder: 3,
  },
];
