export interface Schedule {
  day: string;
  hours: string;
}

export interface Store {
  id: number;
  name: string;
  address: string;
  mapUrl: string;
  schedule: Schedule[];
  coordinates: { lat: number; lng: number };
  image: string; 
}

export const stores: Store[] = [
   {
    id: 1,
    name: "CAFÉ INKARI CENTRO",
    address: "Jirón de la Unión 498, Lima 15001",
    image: "/inkari-centro.jpg", 
    mapUrl: "https://maps.app.goo.gl/DuDDPp3CfNEDGoew8",
    schedule: [
      { day: "Lunes - Sábado", hours: "7:30 am – 10:00 pm" },
      { day: "Domingo", hours: "8:00 am – 10:00 pm" },
    ],
    coordinates: { lat: -12.046909002226878, lng: -77.0319108182273 },
    
  },

  {
    id: 2,
    name: "CAFÉ INKARI SAN ISIDRO",
    address: "C. Las Orquídeas 535, San Isidro 15046",
    image: "/inkari-sanisidro.jpg",
    mapUrl: "https://maps.app.goo.gl/HPpxchP9zGPLyFvt8",
    schedule: [
      { day: "Lunes - Sábado", hours: "07:00 am – 10:30 pm" },
      { day: "Domingo", hours: "07:30 am – 10:00 pm" },
    ],
    coordinates: { lat: -12.092784338659714, lng: -77.02735751088458 },
     
  },
  {
    id: 3,
    name: "CAFÉ INKARI MIRAFLORES",
    address: "Calle Gral. Justiniano Borgoño 647, Miraflores 15074",
    image: "/inkari-miraflores.jpg",
    mapUrl: "https://maps.app.goo.gl/vswMwhhh9Vy7Teiz6",
    schedule: [
      { day: "Lunes - Sábado", hours: "07:00 am – 10:30 pm" },
      { day: "Domingo", hours: "07:30 am – 10:00 pm" },
    ],
    coordinates: { lat: -12.113222327528154, lng: -77.03292328816019 },
     
  },
  {
    id: 4,
    name: "CAFÉ INKARI BARRANCO",
    address: "Av. Pedro de Osma 102, Barranco 15063",
    image: "/inkari-barranco.jpg", 
    mapUrl: "https://maps.app.goo.gl/8ubUBND6bLjfqcLy5",
    schedule: [
      { day: "Lunes - Sábado", hours: "07:00 am – 10:30 pm" },
      { day: "Domingo", hours: "07:30 am – 10:00 pm" },
    ],
    coordinates: { lat: -12.148924864700621, lng: -77.02004700324503 },
    
  },
  
  {
    id: 5,
    name: "CAFÉ INKARI SJL",
    address: "Av. Lurigancho Cdra. 9, San Juan de Lurigancho 15427",
    image: "/inkari-sjl.jpg", 
    mapUrl: "https://maps.app.goo.gl/akAjS9v3odD3GYcY9",
    schedule: [
      { day: "Lunes - Domingo", hours: "10:00 am – 10:30 pm" },
    ],
    coordinates: { lat: -12.015772007956594, lng: -76.99916578702437 },
    
  },
  {
    id: 6,
    name: "CAFÉ INKARI COMAS",
    address: "Av. Los Ángeles 528, Comas 15314",
    image: "/inkari-comas.jpg", 
    mapUrl: "https://maps.app.goo.gl/dvTAafqm8ZYu15tW8",
    schedule: [
      { day: "Lunes - Domingo", hours: "10:00 am – 10:30 pm" },
    ],
    coordinates: { lat: -11.937246219552692, lng: -77.06505828647356 },
    
  },
  {
    id: 7,
    name: "CAFÉ INKARI CALLAO",
    address: "Av. Colonial 3866, Callao 07001",
    image: "/inkari-callao.jpg", 
    mapUrl: "https://maps.app.goo.gl/9wdXWK7dtaTUYdpS8",
    schedule: [
      { day: "Lunes - Domingo", hours: "10:00 am – 10:30 pm" },
    ],
    coordinates: { lat: -12.055108878183585, lng: -77.1022925604707 },
    
  },
  {
    id: 8,
    name: "CAFÉ INKARI CHORRILLOS",
    address: "Prolongación, Chorrillos 15064",
    image: "/inkari-chorrillos.jpg", 
    mapUrl: "https://maps.app.goo.gl/BaBVGQ4Y8UWd5fuw5",
    schedule: [
      { day: "Lunes - Sábado", hours: "7:00 am – 10:30 pm" },
      { day: "Domingo", hours: "07:30 am – 10:00 pm" },
    ],
    coordinates: { lat: -12.179373262255913, lng: -77.00961031276242 },
    
  },
 
];