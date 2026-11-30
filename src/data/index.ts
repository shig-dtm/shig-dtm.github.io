import type { SoundRecipe, GlossaryTerm, MoodTagId } from '@/types';
import cubaseRecipesRaw from './cubaseRecipes.json';
import { GLOSSARY_TERMS as BASE_GLOSSARY_TERMS } from './glossaryTerms';
import { SONG_STRUCTURE_TERMS } from './glossary/songStructureTerms';
import { EDM_SOUND_TERMS } from './glossary/edmSoundTerms';
import { BAND_TECHNIQUE_TERMS } from './glossary/bandTechniqueTerms';
import { MIXING_BASICS_TERMS } from './glossary/mixingBasicsTerms';
import { KAWAII_FUTURE_BASS_TERMS } from './glossary/kawaiiFutureBassTerms';

export const SOUND_RECIPES: SoundRecipe[] = cubaseRecipesRaw as SoundRecipe[];

/** 既存73語 + pronpt03.md拡張分（EDM・バンド曲構成/サウンド/奏法/ミックス基礎）+ Kawaii Future Bass特化語。 */
export const GLOSSARY_TERMS: GlossaryTerm[] = [
  ...BASE_GLOSSARY_TERMS,
  ...SONG_STRUCTURE_TERMS,
  ...EDM_SOUND_TERMS,
  ...BAND_TECHNIQUE_TERMS,
  ...MIXING_BASICS_TERMS,
  ...KAWAII_FUTURE_BASS_TERMS,
];

export function getSoundRecipeByMoodTagId(moodTagId: MoodTagId): SoundRecipe | undefined {
  return SOUND_RECIPES.find((r) => r.id === moodTagId);
}

export const GLOSSARY_TERM_MAP: Record<string, GlossaryTerm> = Object.fromEntries(
  GLOSSARY_TERMS.map((t) => [t.id, t]),
);

export function getGlossaryTermById(id: string): GlossaryTerm | undefined {
  return GLOSSARY_TERM_MAP[id];
}
