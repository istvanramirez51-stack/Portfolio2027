import type { Project } from '../types/project'
import warkuposImage from '../assets/images/selectedworks/Warkupos.jpeg'

export const projects: Project[] = [
  {
    id: 1,
    slug: 'point-of-sale',
    title: 'Warkupos (POS)',
    category: 'POS / Development',
    tags: ['Point Of Sale', 'Development', 'System'],
    year: '2025',
    description:
      'Sebuah sistem yang dapat menyelesaikan masalah mulai dari pemesanan, kasir, pencatatan pemasukan, dan memudahkan pemilik usaha dalam mengelola bisnis.',
    image: warkuposImage,
    featured: true,

    client: 'UMKM',
    role: 'Development Website',
    services: [
      'Menu Order',
      'UI/UX Design',
      'Frontend Development',
    ],
    challenge:
      'Antrean yang tidak terkondisi dan pesanan yang sering salah.',
    solution:
      'Membangun sistem yang dapat memudahkan pengelolaan UMKM.',
    outcome:
      'Merealisasikan kebutuhan client melalui sistem yang dibuat.',
  },
]
