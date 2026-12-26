// Shared constants for OBA International Ltd

export const COMPANY = {
  name: 'OBA International Ltd',
  shortName: 'OBA',
  phoneDisplay: '0916 065 1152',
  phoneRaw: '09160651152',
  phoneIntl: '+234 916 065 1152',
  whatsapp: 'https://wa.me/2349160651152',
  email: 'info@obainternational.com',
  address:
    'HIS GRACE HOUSE, Aladesanmi Road, Asero, opposite RCCG City of David, Abeokuta, Ogun State, Nigeria',
  mapsQuery:
    'HIS GRACE HOUSE Aladesanmi Road Asero Abeokuta Ogun State Nigeria',
  tagline: 'Connecting Worlds. Delivering Trust.',
};

export const BOOKING_STATUSES = [
  'Pending Review',
  'Quotation Sent',
  'Awaiting Payment',
  'Payment Confirmed',
  'Shipment Processing',
  'In Transit',
  'Arrived at Destination',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

// Progress order used to render the tracking timeline (excludes Cancelled).
export const SHIPMENT_FLOW = [
  'Pending Review',
  'Quotation Sent',
  'Awaiting Payment',
  'Payment Confirmed',
  'Shipment Processing',
  'In Transit',
  'Arrived at Destination',
  'Out for Delivery',
  'Delivered',
];

export const SHIPMENT_TYPES = [
  'Air Freight',
  'Sea Freight',
  'Road Transport',
  'Door-to-Door Service',
  'Express Courier',
  'Other',
];

export const PAYMENT_STATUSES = ['initialized', 'success', 'failed', 'abandoned'];

export const CURRENCIES = ['NGN', 'USD', 'GBP', 'EUR'];

export const DEFAULT_SETTINGS = {
  heroEyebrow: 'OBA INTERNATIONAL LTD',
  heroTitleA: 'Your Trusted Partner in',
  heroTitleB: 'Global Logistics',
  heroSubtitle:
    'Ship, track and deliver with confidence. From Nigeria to the world — fast, secure and reliable.',
  heroImage: '/hero-v2.jpg',
  heroTaglineA: 'Connecting Worlds.',
  heroTaglineB: 'Delivering Trust.',
  heroCtaSecondary: 'Watch Our Services',
  // Trust bar shown inside the hero. Every value is editable in
  // Admin → Website Content; confirm the claims before publishing.
  trustItems: [
    { icon: 'Globe', title: 'Express Delivery', text: 'Book urgent and standard shipments' },
    { icon: 'ShieldCheck', title: 'Secure & Reliable', text: 'Your cargo, our priority' },
    {
      icon: 'Package',
      title: 'Trusted Carriers',
      text: 'Global carrier options',
      type: 'carriers',
    },
    { icon: 'Headphones', title: 'Dedicated Support', text: 'Always here to help' },
  ],
  // Comma-separated carrier partnerships. Leave EMPTY unless the business has
  // confirmed them — the carrier strip is hidden automatically when empty.
  trustedCarriers: '',
  trustedCarriersLabel: 'Trusted Global Carriers',
  whyChooseUs: [
    {
      icon: 'FileCheck2',
      title: 'Convenient Booking',
      text: 'Submit your shipment request online in minutes and receive a quotation from our team.',
    },
    {
      icon: 'Radar',
      title: 'Transparent Tracking',
      text: 'Follow your shipment with clear, step-by-step updates from booking to delivery.',
    },
    {
      icon: 'ShieldCheck',
      title: 'Secure Handling',
      text: 'Your cargo is handled with care at every stage of the journey.',
    },
    {
      icon: 'Headphones',
      title: 'Dependable Support',
      text: 'Reach our team by phone, WhatsApp or email whenever you need assistance.',
    },
  ],
  currency: 'NGN',
};

export const DEFAULT_SERVICES = [
  {
    id: 'svc-air',
    name: 'Air Freight',
    icon: 'Plane',
    tagline: 'Fast delivery for urgent shipments',
    description:
      'Time-sensitive cargo moved by air with careful handling and clear status updates from departure to arrival.',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'svc-sea',
    name: 'Sea Freight',
    icon: 'Ship',
    tagline: 'Cost-effective for large cargo',
    description:
      'Reliable ocean freight for larger and heavier consignments, planned around your schedule and budget.',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'svc-road',
    name: 'Road Transport',
    icon: 'Truck',
    tagline: 'Safe and timely delivery',
    description:
      'Ground transport solutions for pickup and delivery, coordinated end-to-end by our operations team.',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'svc-door',
    name: 'Door-to-Door Service',
    icon: 'Package',
    tagline: 'From pickup to delivery',
    description:
      'Complete door-to-door handling — collection, documentation support, transit and final delivery.',
    active: true,
    sortOrder: 4,
  },
];

export const DEFAULT_FAQS = [
  {
    id: 'faq-1',
    question: 'How do I book a shipment with OBA International Ltd?',
    answer:
      'Click "Book a Shipment", complete the booking form with your pickup and destination details, and submit. Our team will review your request and send you a quotation. Once you confirm and complete payment, you will receive a tracking number to monitor your shipment.',
    sortOrder: 1,
  },
  {
    id: 'faq-2',
    question: 'How much does it cost to ship?',
    answer:
      'Shipping costs depend on the destination, weight, dimensions and shipment type. We do not publish fixed rates because every consignment is different — submit a booking request and our team will prepare a transparent quotation for you.',
    sortOrder: 2,
  },
  {
    id: 'faq-3',
    question: 'How can I track my shipment?',
    answer:
      'After your booking is confirmed and payment is verified, you will receive a tracking number. Enter it on the Track Shipment page to see your current status, origin, destination and full progress timeline.',
    sortOrder: 3,
  },
  {
    id: 'faq-4',
    question: 'What payment methods do you accept?',
    answer:
      'We accept secure online payments through Paystack once your quotation has been issued and confirmed. You will only be asked to pay after reviewing your quotation.',
    sortOrder: 4,
  },
  {
    id: 'faq-5',
    question: 'Which documents do I need to ship?',
    answer:
      'Required documents vary by destination and cargo type. When you submit a booking, you can attach supporting documents, and our team will advise you on anything else needed for your shipment.',
    sortOrder: 5,
  },
  {
    id: 'faq-6',
    question: 'How do I contact OBA International Ltd?',
    answer:
      'Call us on 0916 065 1152, message us on WhatsApp, or visit us at HIS GRACE HOUSE, Aladesanmi Road, Asero, opposite RCCG City of David, Abeokuta, Ogun State, Nigeria.',
    sortOrder: 6,
  },
];
