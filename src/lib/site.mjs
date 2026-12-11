// Company facts — all taken from the public pages of 4kolesa.org
// (header, footer, /kontakty/, /trade-in/, contact popup).

export const SITE = {
  name: '4Колеса',
  legal: 'Мережа автосалонів 4КОЛЕСА',
  url: 'https://4kolesa.org',
  email: '4.kholesa@gmail.com',
  hotline: '0 800 204 785', // from the privacy policy
  address: '08303, Україна, м. Бориспіль, вул. Запорізька, 26',
  // header "Контакти" dropdown
  mainPhones: [
    { label: 'Київ, Львів, Бориспіль', tel: '+380733880016', text: '+38 073 388 00 16' },
    { label: 'Харків', tel: '+380730727698', text: '+38 073 072 76 98' },
  ],
  tradeInPhone: { tel: '+380634100906', text: '+38 063 410 09 06' },
  support: { label: 'Техпідтримка', telegram: 'https://t.me/programming4kolesa' },
  messengers: {
    telegram: 'https://t.me/+380952193932',
    viber: 'viber://chat?number=%2B380679666278',
    whatsapp: 'https://api.whatsapp.com/send?phone=380679666278',
  },
  socials: [
    { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=100087044055455' },
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/4kolesa.ukraine/' },
    { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@4kolesa.org' },
    { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/channel/UCK2YBhA4p5cqjgCvaEjkJ5g' },
  ],
};

const t = (n) => ({ tel: '+' + n.replace(/\D/g, ''), text: n });

export const SALONS = [
  {
    id: 'boryspil', city: 'Бориспіль', name: '4Колеса Бориспіль',
    address: 'м. Бориспіль, вул. Запорізька, 26', note: 'Автосалон і СТО',
    img: 'salon-boryspil.webp',
    sales: [t('+38 095 219 39 32'), t('+38 063 410 10 78')],
    service: [t('+38 067 239 17 67'), t('+38 063 104 59 83')],
    telegram: 'https://t.me/Kolesa_manager', whatsapp: '380952193932', viber: '380952193932',
    serviceTelegram: 'https://t.me/servis4Kolesa',
    map: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d324925.26904924365!2d30.60545!3d50.4880485!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4e7ed53eaa675%3A0xb788d44df2f21d28!2zNNCa0L7Qu9C10YHQsA!5e0!3m2!1suk!2sua!4v1725015612286!5m2!1suk!2sua',
    route: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('4Колеса, вул. Запорізька 26, Бориспіль'),
  },
  {
    id: 'respublika', city: 'Київ', place: 'ТРЦ «Республіка»', name: '4Колеса Київ · ТРЦ «Республіка»',
    address: 'м. Київ, вул. Кільцева дорога, 1', note: 'ТРЦ «Республіка», перший поверх, приміщення D-204',
    img: 'salon-respublika.webp',
    sales: [t('+38 067 155 73 73'), t('+38 050 083 44 41')],
    telegram: 'https://t.me/kolesaRespublika', whatsapp: '380500834441', viber: '380500834441',
    map: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d10178.153815060805!2d30.4487926!3d50.3751602!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4c90011080b81%3A0xb6903f18c6ebcb72!2zNNCa0L7Qu9C10YHQsA!5e0!3m2!1suk!2sua!4v1725015553580!5m2!1suk!2sua',
    route: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('ТРЦ Республіка, Кільцева дорога 1, Київ'),
  },
  {
    id: 'stolychne', city: 'Київ', place: 'Столичне шосе', name: '4Колеса Київ · Столичне шосе',
    address: 'м. Київ, вул. Ходосівська, 10', note: 'Столичне шосе',
    img: 'salon-stolychne.webp',
    sales: [t('+38 050 850 06 06'), t('+38 063 410 09 07')],
    telegram: 'https://t.me/kolesaRespublika', whatsapp: '380500834441', viber: '380500834441',
    map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d40720.90214819709!2d30.5001517612399!3d50.36550309337643!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4c74a7017da63%3A0xb60a31262d74357b!2zNNCa0L7Qu9C10YHQsA!5e0!3m2!1suk!2sua!4v1771345021298!5m2!1suk!2sua',
    route: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('4Колеса, Ходосівська 10, Київ'),
  },
  {
    id: 'lviv', city: 'Львів', name: '4Колеса Львів',
    address: 'м. Львів, вул. Зелена', note: 'Логістичний центр PORT Lviv',
    img: 'salon-lviv.webp',
    sales: [t('+38 067 339 55 42'), t('+38 063 410 09 39')],
    telegram: 'https://t.me/Lviv4Kolesa', whatsapp: '380634100939', viber: '380634100939',
    map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2576.3326947218584!2d24.091307800000003!3d49.7798082!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x473ae9e44cb1d10f%3A0x8a52bc1bbe9939b6!2zNNCa0L7Qu9C10YHQsA!5e0!3m2!1suk!2sua!4v1725015474128!5m2!1suk!2sua',
    route: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('4Колеса, PORT Lviv, вул. Зелена, Львів'),
  },
  {
    id: 'kharkiv', city: 'Харків', name: '4Колеса Харків',
    address: 'м. Харків, вул. Тюрінська, 17', note: 'Автосалон і СТО',
    img: 'salon-kharkiv.webp',
    sales: [t('+38 093 106 31 20'), t('+38 063 709 07 77')],
    service: [t('+38 063 560 05 35')],
    telegram: 'https://t.me/kharkiv_4_kolesa', whatsapp: '380953623841',
    map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2564.9859164102263!2d36.277820399999996!3d49.992873499999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4127a10045e2d499%3A0x113a74c8d30b227f!2z0JDQstGC0L7RgdCw0LvQvtC9ICI0INC60L7Qu9C10YHQsCIg0KLQntCSICLQodCa0JDQmSDQm9Ci0JQi!5e0!3m2!1suk!2sua!4v1749208986744!5m2!1suk!2sua',
    route: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('4 колеса, Тюрінська 17, Харків'),
  },
  {
    id: 'vinnytsia', city: 'Вінниця', name: '4Колеса Вінниця',
    address: 'смт Стрижавка, Київське шосе, 4', note: 'Автосалон і сервіс',
    sales: [t('+38 096 023 87 75')],
    service: [t('+38 098 880 50 58'), t('+38 068 550 55 08')],
    whatsapp: '380960238775', viber: '380960238775',
    email: 'haval.vn@gmail.com', serviceEmail: 'havalservis.vn@gmail.com',
    route: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Київське шосе 4, Стрижавка'),
  },
];

export const STO = [
  { city: 'СТО Бориспіль', phones: [t('+38 067 239 17 67'), t('+38 063 104 59 83')], telegram: 'https://t.me/servis4Kolesa', whatsapp: '380672391767', viber: '380672391767' },
  { city: 'СТО Харків', phones: [t('+38 063 560 05 35')] },
  { city: 'Сервіс Вінниця', phones: [t('+38 098 880 50 58'), t('+38 068 550 55 08')] },
];

export const NAV = [
  { href: 'novi-avtomobili/', label: 'Нові авто' },
  { href: 'avtomobili-s-probigom/', label: 'З пробігом' },
  { href: 'premium-auto/', label: 'Преміум' },
  { href: 'trade-in/', label: 'Trade-In' },
  {
    label: 'Сервіс', children: [
      { href: 'sto/', label: 'СТО', desc: 'Регламент, діагностика, ремонт EV та гібридів' },
      { href: 'zaryadni-stancziyi/', label: 'Зарядні станції', desc: 'Портативні зарядки, адаптери, інвертори' },
      { href: 'zapchastyny/', label: 'Запчастини', desc: 'Оригінальні деталі BYD, VW, Honda та інших' },
      { href: 'aksesuary/', label: 'Аксесуари', desc: 'Ключі, модулі, акумулятори та інше' },
    ],
  },
  { href: 'blog/', label: 'Блог' },
  { href: 'kontakty/', label: 'Контакти' },
];
