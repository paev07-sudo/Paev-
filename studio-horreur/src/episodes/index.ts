import type { MiseEnScene } from './plateau';
import type { Montage } from '../moteur/jeu';
import { E1, habillageE1 } from './E1';

/** Registre des épisodes mis en scène. Ajouter un épisode = un fichier de mise en scène et une ligne ici. */
export interface FicheEpisode { histoire: string; id: string; plans: MiseEnScene; habillage: (x: CanvasRenderingContext2D, M: Montage, t: number) => void }
export const EPISODES: Record<string, FicheEpisode> = {
  E1: { histoire: 'compte-moi', id: 'E1', plans: E1, habillage: habillageE1 },
};
