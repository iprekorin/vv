import { Verse, Reciter } from '../types';

const QURAN_API_BASE = 'https://api.quran.com/api/v4';
const EVERY_AYAH_BASE = 'https://everyayah.com/data';

export async function fetchVerses(
  chapterId: number,
  translationId: number = 131
): Promise<Verse[]> {
  const allVerses: Verse[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const url = `${QURAN_API_BASE}/verses/by_chapter/${chapterId}?language=en&words=false&translations=${translationId}&fields=text_uthmani,text_imlaei&page=${page}&per_page=50`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      
      totalPages = data.pagination.total_pages;
      
      const verses: Verse[] = data.verses.map((v: any) => ({
        id: v.id,
        verseKey: v.verse_key,
        verseNumber: v.verse_number,
        textUthmani: v.text_uthmani,
        textSimple: v.text_imlaei || v.text_uthmani,
        translation: v.translations?.[0]?.text?.replace(/<[^>]*>/g, '') || '',
        transliteration: ''
      }));
      
      allVerses.push(...verses);
      page++;
    } catch (error) {
      console.error('Error fetching verses:', error);
      throw error;
    }
  } while (page <= totalPages);

  return allVerses;
}

export function getAudioUrl(
  reciter: Reciter,
  surahNumber: number,
  verseNumber: number
): string {
  // Format: 3-digit surah number + 3-digit verse number
  const surahStr = surahNumber.toString().padStart(3, '0');
  const verseStr = verseNumber.toString().padStart(3, '0');
  const filename = `${surahStr}${verseStr}.mp3`;
  
  return `${EVERY_AYAH_BASE}/${reciter.folderPath}/${filename}`;
}

export function getAudioUrls(
  reciter: Reciter,
  surahNumber: number,
  startVerse: number,
  endVerse: number
): string[] {
  const urls: string[] = [];
  for (let i = startVerse; i <= endVerse; i++) {
    urls.push(getAudioUrl(reciter, surahNumber, i));
  }
  return urls;
}

export async function preloadAudio(url: string): Promise<HTMLAudioElement> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.preload = 'auto';
    
    audio.oncanplaythrough = () => resolve(audio);
    audio.onerror = () => reject(new Error(`Failed to load audio: ${url}`));
    
    audio.src = url;
  });
}

export async function loadAudioDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audio.preload = 'metadata';
    
    audio.onloadedmetadata = () => {
      resolve(audio.duration);
    };
    audio.onerror = () => reject(new Error(`Failed to load audio metadata: ${url}`));
    
    audio.src = url;
  });
}

export async function fetchAudioDurations(
  reciter: Reciter,
  surahNumber: number,
  verses: Verse[]
): Promise<number[]> {
  const durations: number[] = [];
  
  for (const verse of verses) {
    const url = getAudioUrl(reciter, surahNumber, verse.verseNumber);
    try {
      const duration = await loadAudioDuration(url);
      durations.push(duration);
    } catch (error) {
      console.error(`Error loading duration for verse ${verse.verseNumber}:`, error);
      durations.push(5); // Default duration
    }
  }
  
  return durations;
}

// Convert Arabic numerals to Eastern Arabic numerals
export function toArabicNumerals(num: number): string {
  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(digit => arabicNumerals[parseInt(digit)] || digit).join('');
}

// Get verse end marker
export function getVerseEndMarker(verseNumber: number): string {
  return `﴿${toArabicNumerals(verseNumber)}﴾`;
}
