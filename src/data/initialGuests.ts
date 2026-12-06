import type { Guest, WeddingConfig } from '../types/wedding';

// Cierre automático al finalizar el 3 de enero de 2027 (hora Colombia UTC-5), aunque el mensaje público indica 26 de diciembre
export const RSVP_DEADLINE_MS = new Date('2027-01-04T00:00:00-05:00').getTime();

export const isRsvpDeadlinePassed = (): boolean => Date.now() >= RSVP_DEADLINE_MS;

export const INITIAL_WEDDING_CONFIG: WeddingConfig = {
  brideName: 'María Camila',
  groomName: 'Raúl Ernesto',
  weddingDate: '2027-01-31T17:00:00-05:00', // 31 de Enero de 2027 a las 5:00 PM
  ceremonyTime: '5:00 PM',
  receptionTime: 'Hasta la madrugada',
  ceremonyVenue: 'Sede Campestre (Ceremonia y Celebración)',
  ceremonyAddress: 'Vereda El Noral, Copacabana, Antioquia (Área Metropolitana de Medellín)',
  ceremonyMapsUrl: "https://www.google.com/maps/place/6%C2%B021'59.7%22N+75%C2%B030'12.3%22W/@6.3665924,-75.5059852,17z/data=!3m1!4b1!4m4!3m3!8m2!3d6.3665924!4d-75.5034103",
  receptionVenue: 'Jardines & Salón Campestre',
  receptionAddress: 'Vereda El Noral, Copacabana, Antioquia',
  receptionMapsUrl: "https://www.google.com/maps/place/6%C2%B021'59.7%22N+75%C2%B030'12.3%22W/@6.3665924,-75.5059852,17z/data=!3m1!4b1!4m4!3m3!8m2!3d6.3665924!4d-75.5034103",
  dressCodeTitle: 'Tu Esencia & Comodidad',
  dressCodeDescription: 'Queremos que ese día puedas lucir con tu esencia, y disfrutes de la comodidad de ser tú.',
  bankAccountInfo: {
    bankName: 'Bancolombia',
    accountType: 'Ahorros',
    accountNumber: '31600009991',
    holderName: 'María Camila Palacio Tovar',
    idNumber: 'CC 1.234.567.890',
  },
};

export const INITIAL_GUESTS: Guest[] = [
  {
    id: 'e8a8b132-7fd8-4d5c-9c02-e22131ec8701',
    code: 'cair-paravel',
    name: 'Familia Pérez Gómez',
    phone: '+57 300 123 4567',
    passes: 4,
    confirmedPasses: 4,
    status: 'confirmed',
    dietaryPreference: 'standard',
    notes: '¡Qué felicidad tan grande, allá estaremos celebrando con ustedes!',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '92c58e41-0f38-4e89-a2e6-764bc5f8b902',
    code: 'farol-narnia',
    name: 'María Victoria Restrepo',
    phone: '+57 310 987 6543',
    passes: 2,
    confirmedPasses: 2,
    status: 'confirmed',
    dietaryPreference: 'vegetarian',
    dietaryNotes: 'Una persona es vegetariana',
    notes: 'Los queremos mucho. ¡Un abrazo enorme!',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '15d97a63-b81f-4b0e-9134-2e9124a9c303',
    code: 'leon-aslan',
    name: 'Carlos Mario Mendoza',
    phone: '+57 320 444 5566',
    passes: 2,
    confirmedPasses: 0,
    status: 'declined',
    notes: 'Nos duele mucho no poder estar ese día por un viaje familiar programado, pero les enviamos todas nuestras bendiciones.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '6b3f71c4-9e52-47d1-a3f2-108154c8d404',
    code: 'estrella-alba',
    name: 'Valentina Ramírez & Acompañante',
    phone: '+57 301 888 9900',
    passes: 2,
    confirmedPasses: 0,
    status: 'pending',
  },
  {
    id: 'a42e85b9-2c17-48f0-b98a-530182d7e505',
    code: 'ropero-magico',
    name: 'Felipe Soto',
    phone: '+57 315 777 2211',
    passes: 1,
    confirmedPasses: 0,
    status: 'pending',
  },
];
