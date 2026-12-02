export const chapters = [
  { id: 'arrival', number: '01', title: 'The Arrival', short: 'Arrival' },
  { id: 'form-and-space', number: '02', title: 'Form & Space', short: 'Form & Space' },
  { id: 'beyond-the-walls', number: '03', title: 'Beyond the Walls', short: 'Interiors' },
  { id: 'art-of-light', number: '04', title: 'The Art of Light', short: 'Light' },
  { id: 'crafted-details', number: '05', title: 'Crafted Details', short: 'Details' },
  { id: 'explore', number: '06', title: 'Explore Aether', short: 'Explore' },
  { id: 'private-viewing', number: '07', title: 'Private Viewing', short: 'Private Viewing' },
] as const;

export type ChapterId = (typeof chapters)[number]['id'];

export const chapterById = (id: ChapterId) => chapters.find((c) => c.id === id)!;
