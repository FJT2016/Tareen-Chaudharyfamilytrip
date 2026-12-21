// Static trip info. Prices are rough estimates for planning; always confirm before booking.

export const MAD_TO_QAR = 0.38; // approx. 1 MAD ≈ 0.38 QAR

export const fmtMAD = (n: number) => `MAD ${Math.round(n).toLocaleString("en-US")}`;
export const fmtQAR = (n: number) => `≈ QAR ${Math.round(n * MAD_TO_QAR).toLocaleString("en-US")}`;

export const IMAGES = {
  villa: "https://images.unsplash.com/photo-1570133435807-5feefeb2d196?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
  mosque: "https://images.unsplash.com/photo-1642952568203-7c39131d0bf6?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
  van: "https://images.pexels.com/photos/17455625/pexels-photo-17455625.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  tiles: "https://images.pexels.com/photos/11093047/pexels-photo-11093047.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
};

export const DAYS = [
  { date: "Mon 8 Mar", city: "Doha → Casablanca → Marrakech", night: "Night 1 · Marrakech villa" },
  { date: "Tue 9 Mar", city: "Marrakech", night: "Night 2 · Marrakech villa" },
  { date: "Wed 10 Mar", city: "Marrakech · Atlas", night: "Night 3 · Marrakech villa" },
  { date: "Thu 11 Mar", city: "Marrakech · Agafay", night: "Night 4 · Marrakech villa" },
  { date: "Fri 12 Mar", city: "Marrakech → Casablanca", night: "Night 5 · Casablanca hotel" },
  { date: "Sat 13 Mar", city: "Casablanca → Doha", night: "Home" },
];

export const TRIP_NOTE =
  "Heads-up: Ramadan is expected to end around 9–10 March 2027 (Eid al-Fitr, moon-sighting dependent). Some shops, museums and the Hassan II Mosque tours may keep shorter hours, so book key visits early.";

export const LINKS = {
  evisa: "https://www.acces-maroc.ma",
  usTravel: "https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Morocco.html",
  indiaEmbassy: "https://www.indianembassyrabat.gov.in",
  usConsulate: "https://ma.usembassy.gov",
  majorelle: "https://www.jardinmajorelle.com",
  hassan: "https://www.mosqueehassan2.com",
};

export const VISA_INFO = {
  IN: {
    badge: "E-Visa needed",
    text: "Indian passports need a Morocco e-Visa. Apply only on the official ACCES Maroc portal, one application per person (kids too). Apply at least 2–3 weeks before 8 March and print the approval.",
  },
  US: {
    badge: "No visa · up to 90 days",
    text: "US passports enter Morocco visa-free for up to 90 days. Passport must be valid for the whole stay (6 months recommended) with a blank page.",
  },
};

export type Villa = {
  id: string; title: string; area: string; why: string[]; priceMAD: [number, number]; link: string; linkLabel: string;
};

const airbnb = (q: string) =>
  `https://www.airbnb.com/s/${q}/homes?checkin=2027-03-08&checkout=2027-03-12&adults=8&children=2&min_bedrooms=5&amenities%5B%5D=7`;

export const VILLAS: Villa[] = [
  {
    id: "palmeraie",
    title: "Palmeraie family villa · 5–6 bedrooms",
    area: "La Palmeraie · ~20 min to the medina",
    why: ["Large heated pool + garden for the kids", "Ground-floor suite for the seniors", "Staff and private chef usually included", "Easy van parking at the gate"],
    priceMAD: [5000, 8000],
    link: airbnb("Palmeraie--Marrakesh--Morocco"),
    linkLabel: "Search Palmeraie villas (dates & 10 guests set)",
  },
  {
    id: "ourika",
    title: "Route de l'Ourika estate villa",
    area: "Route de l'Ourika · ~15–25 min to the medina",
    why: ["Big private grounds, Atlas mountain views", "Usually cheaper per night for 10 guests", "Closer to the Atlas day trip"],
    priceMAD: [4000, 6500],
    link: airbnb("Route-de-l-Ourika--Marrakesh--Morocco"),
    linkLabel: "Search Ourika-road villas",
  },
  {
    id: "medina",
    title: "Whole riad with plunge pool",
    area: "Inside the medina · walk to Jemaa el-Fnaa",
    why: ["Walk to souks and sights", "Authentic Moroccan courtyard", "Small pool only; stairs and no van access (harder for seniors)"],
    priceMAD: [3500, 6000],
    link: airbnb("Medina--Marrakesh--Morocco"),
    linkLabel: "Search whole riads",
  },
];

export const VILLA_CHECKLIST = [
  "Heated pool (March water is cold without heating)",
  "5+ bedrooms, at least one on the ground floor",
  "Pool fence or safety cover for the 8- and 10-year-old",
  "Parking for two Vito vans",
  "Breakfast / chef included, free cancellation",
];

export const TRANSFER_OPTIONS = [
  {
    id: "rent",
    title: "Rent 2 Vito vans",
    priceLine: "≈ MAD 1,200–1,800 per van / day (≈ QAR 460–680)",
    total: "≈ MAD 14,000–20,000 for 6 days (≈ QAR 5,300–7,600) + fuel, ~MAD 100 tolls each way",
    pros: ["Freedom for day trips", "Can be cheaper if you drive a lot"],
    cons: ["Two of you must drive (Indian licence + International Driving Permit)", "Large deposit on a credit card", "Medina traffic and parking are hard"],
  },
  {
    id: "private",
    title: "Private transfer with drivers",
    priceLine: "≈ MAD 2,000–2,500 per van, one way (≈ QAR 760–950)",
    total: "≈ MAD 8,000–10,000 for both legs, 2 vans × 2 ways (≈ QAR 3,000–3,800)",
    pros: ["Meet & greet at CMN arrivals", "Everyone relaxes, nobody drives tired", "Drivers can also be hired for day trips"],
    cons: ["Day trips are booked separately", "Less flexible timing"],
  },
];

export const TRANSFER_TIP =
  "Our pick for this group: private transfers for the airport ↔ Marrakech legs, plus a driver-at-disposal for the Atlas and Agafay days. With seniors and kids, nobody has to drive 3 hours after a flight.";

export const EMERGENCY = [
  { label: "Police", value: "19" },
  { label: "Ambulance / Fire", value: "15" },
  { label: "Gendarmerie (outside cities)", value: "177" },
];
