export const CategoryData = [
  'Our Indore',
  'Wedding Da Season',
  'Leisure',
  'Food',
  'Realty',
  'LifeStyle',
  'Health',
  'Education',
  'Automobile',
  'Hotels',
  'Business',
  'Sports',
  'Utility',
  'Piligrims',
  'Others',
];

export const EnguiryData = ['Help', 'Promotion', 'Information'];

// ---------------------------------------------------------------------------
// Catalog tabs. Products and services both come from the API now,
// see @features/catalogService.
// ---------------------------------------------------------------------------
export const CatalogTabData = ['Products', 'Services'];

// Service booking time slots. Replace with the slots API when it is available.
export const TimeSlotData = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
];

// ---------------------------------------------------------------------------
// Vendor module. The dashboard numbers come from vendor/dashboard
// (@features/vendorService); only the menu rows below stay static.
// ---------------------------------------------------------------------------
export const VendorTabData = ['Services', 'Products'];

// Row ids are what getMenuSubTitle counts against, so they must stay in sync
// with @features/vendorService.
export const VendorMenuData = {
  Services: {
    menu: [
      {
        id: 'my-services',
        icon: 'setting',
        title: 'My Services',
        route: 'MyServices',
      },
      {
        id: 'booking-history',
        icon: 'time',
        title: 'Booking History',
        route: 'BookingHistory',
      },
    ],
    recentTitle: 'Recent Bookings',
  },
  Products: {
    menu: [
      {
        id: 'my-products',
        icon: 'order',
        title: 'My Products',
        route: 'MyProducts',
      },
      {
        id: 'order-history',
        icon: 'time',
        title: 'Order History',
        route: 'OrderHistory',
      },
    ],
    recentTitle: 'Recent Orders',
  },
};

// Vendor products listing. Static till the vendor product API is ready.
export const VendorProductData = [
  {
    id: 1,
    name: 'Special Chole Bhature',
    description:
      'its cutest little spot with amazingly food. the service was amazingly and we definitely be back again.',
    actual_price: 199,
    price: 149,
    image: '',
    isActive: true,
  },
  {
    id: 2,
    name: 'Paneer Butter Masala',
    description:
      'its cutest little spot with amazingly food. the service was amazingly and we definitely be back again.',
    actual_price: 199,
    price: 149,
    image: '',
    isActive: true,
  },
  {
    id: 3,
    name: 'Veg Hyderabadi Biryani',
    description:
      'its cutest little spot with amazingly food. the service was amazingly and we definitely be back again.',
    actual_price: 199,
    price: 149,
    image: '',
    isActive: true,
  },
];

// Vendor services listing. Static till the vendor service API is ready.
export const VendorServiceData = [
  {
    id: 1,
    name: 'Haircut + Styling',
    description:
      'Professional haircut and styling. Includes wash, cut, blow dry and styling. Suitable for all hair types.',
    duration: '30min',
    actual_price: 199,
    price: 149,
    image: '',
    isActive: true,
  },
  {
    id: 2,
    name: 'Hair Spa',
    description:
      'Professional haircut and styling. Includes wash, cut, blow dry and styling. Suitable for all hair types.',
    duration: '1 hr',
    actual_price: 199,
    price: 149,
    image: '',
    isActive: true,
  },
  {
    id: 3,
    name: 'Hair cut, Spa and Hair Color',
    description:
      'Professional haircut and styling. Includes wash, cut, blow dry and styling. Suitable for all hair types.',
    duration: '3 hrs',
    actual_price: 999,
    price: 899,
    image: '',
    isActive: true,
  },
];

// Categories offered while adding a vendor product.
export const VendorProductCategoryData = [
  'Food & Beverages',
  'Salon & Spa',
  'Grocery',
  'Fashion',
  'Electronics',
  'Health & Fitness',
  'Others',
];

// Categories offered while adding a vendor service.
export const VendorServiceCategoryData = [
  'Salon & Spa',
  'Health & Fitness',
  'Home Services',
  'Repair & Maintenance',
  'Education & Coaching',
  'Events & Photography',
  'Others',
];

// Duration options offered while adding a vendor service.
export const VendorServiceDurationData = [
  '15min',
  '30min',
  '45min',
  '1 hr',
  '1.5 hrs',
  '2 hrs',
  '3 hrs',
  '1 day',
  '2 days',
  '3 days',
];

// Vendor order history. Static till the vendor order API is ready.
export const VendorOrderFilterData = ['Last 7 days', 'Previous order'];

export const VendorOrderHistoryData: { [key: string]: any[] } = {
  'Last 7 days': [
    {
      id: 1,
      name: 'Special Chole Bhature',
      actual_price: 199,
      price: 149,
      customerName: 'Ravi Arora',
      customerMobile: '9893948112',
      address: 'Regal Square M.G. Road Indore',
      image: '',
    },
    {
      id: 2,
      name: 'Paneer Butter Masala',
      actual_price: 199,
      price: 149,
      customerName: 'Neha Patel',
      customerMobile: '9827011223',
      address: 'Vijay Nagar Square Indore',
      image: '',
    },
    {
      id: 3,
      name: 'Veg Hyderabadi Biryani',
      actual_price: 199,
      price: 149,
      customerName: 'Amit Jain',
      customerMobile: '9713345566',
      address: 'Palasia Square A.B. Road Indore',
      image: '',
    },
  ],
  'Previous order': [
    {
      id: 4,
      name: 'Special Chole Bhature',
      actual_price: 199,
      price: 129,
      customerName: 'Karan Verma',
      customerMobile: '9926778899',
      address: 'Rajwada Main Road Indore',
      image: '',
    },
    {
      id: 5,
      name: 'Masala Dosa',
      actual_price: 149,
      price: 99,
      customerName: 'Neha Kulkarni',
      customerMobile: '9755512340',
      address: 'Sapna Sangeeta Road Indore',
      image: '',
    },
  ],
};
