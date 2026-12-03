import { describe, expect, it } from 'vitest';
import {
  SCALES,
  buildChart,
  enharmonic,
  keySignatureLabel,
  noteName,
  pcOf,
  resolveRoot,
  rootLabel,
  type ScaleId,
} from './logic';

const names = (pc: number, id: ScaleId, pref: 'auto' | 'sharp' | 'flat' = 'auto') =>
  buildChart(pc, id, pref).notes.map((n) => n.name);
const chords = (pc: number, id: ScaleId, size: 3 | 4, pref: 'auto' | 'sharp' | 'flat' = 'auto') =>
  (size === 3 ? buildChart(pc, id, pref).triads : buildChart(pc, id, pref).sevenths).map((c) => c.name);
const degrees = (id: ScaleId, size: 3 | 4) =>
  (size === 3 ? buildChart(0, id).triads : buildChart(0, id).sevenths).map((c) => c.degree);

describe('auto root spelling (conventional keys)', () => {
  it('major keys use the usual spellings', () => {
    const roots = Array.from({ length: 12 }, (_, pc) => buildChart(pc, 'major').rootName);
    expect(roots).toEqual(['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']);
  });

  it('minor keys use the usual spellings', () => {
    const roots = Array.from({ length: 12 }, (_, pc) => buildChart(pc, 'minor').rootName);
    expect(roots).toEqual(['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B']);
  });

  it('modes pick the spelling with fewer accidentals', () => {
    expect(buildChart(3, 'dorian').rootName).toBe('E♭'); // D♭ major (5♭) rather than C♯ major (7♯)
    expect(buildChart(8, 'phrygian').rootName).toBe('G♯'); // E major rather than F♭ major
    expect(buildChart(10, 'lydian').rootName).toBe('B♭'); // F major
    expect(buildChart(1, 'locrian').rootName).toBe('C♯'); // D major
  });

  it('never produces a theoretical key signature in auto mode', () => {
    for (const s of SCALES) {
      for (let pc = 0; pc < 12; pc++) {
        expect(Math.abs(buildChart(pc, s.id).fifths), `${pc} ${s.id}`).toBeLessThanOrEqual(7);
      }
    }
  });
});

describe('letter-based spelling', () => {
  it('F♯ major has E♯', () => {
    expect(names(6, 'major')).toEqual(['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']);
  });

  it('G♭ major has C♭ when ♭ is chosen', () => {
    expect(names(6, 'major', 'flat')).toEqual(['G♭', 'A♭', 'B♭', 'C♭', 'D♭', 'E♭', 'F']);
  });

  it('flat keys', () => {
    expect(names(3, 'major')).toEqual(['E♭', 'F', 'G', 'A♭', 'B♭', 'C', 'D']);
    expect(names(1, 'major')).toEqual(['D♭', 'E♭', 'F', 'G♭', 'A♭', 'B♭', 'C']);
  });

  it('minor keys', () => {
    expect(names(9, 'minor')).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    expect(names(3, 'minor')).toEqual(['E♭', 'F', 'G♭', 'A♭', 'B♭', 'C♭', 'D♭']);
    expect(names(8, 'minor')).toEqual(['G♯', 'A♯', 'B', 'C♯', 'D♯', 'E', 'F♯']);
  });

  it('E harmonic minor has D♯', () => {
    expect(names(4, 'harmonicMinor')).toEqual(['E', 'F♯', 'G', 'A', 'B', 'C', 'D♯']);
  });

  it('G♯ harmonic minor keeps the letter F with a double sharp', () => {
    const chart = buildChart(8, 'harmonicMinor');
    expect(chart.notes.map((n) => n.name)).toEqual(['G♯', 'A♯', 'B', 'C♯', 'D♯', 'E', 'F♯♯']);
    expect(chart.hasDoubleAccidental).toBe(true);
    expect(pcOf(chart.notes[6].note)).toBe(7);
  });

  it('C melodic minor', () => {
    expect(names(0, 'melodicMinor')).toEqual(['C', 'D', 'E♭', 'F', 'G', 'A', 'B']);
  });

  it('modes', () => {
    expect(names(10, 'dorian')).toEqual(['B♭', 'C', 'D♭', 'E♭', 'F', 'G', 'A♭']);
    expect(names(4, 'phrygian')).toEqual(['E', 'F', 'G', 'A', 'B', 'C', 'D']);
    expect(names(5, 'lydian')).toEqual(['F', 'G', 'A', 'B', 'C', 'D', 'E']);
    expect(names(7, 'mixolydian')).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F']);
    expect(names(11, 'locrian')).toEqual(['B', 'C', 'D', 'E', 'F', 'G', 'A']);
    expect(names(2, 'dorian')).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);
  });

  it('every 7-note scale in every key uses each letter once and has the right pitches', () => {
    for (const s of SCALES.filter((x) => x.degrees.length === 7)) {
      for (let pc = 0; pc < 12; pc++) {
        for (const pref of ['auto', 'sharp', 'flat'] as const) {
          const chart = buildChart(pc, s.id, pref);
          const letters = chart.notes.map((n) => n.note.letter);
          expect(new Set(letters).size, `${pc} ${s.id} ${pref}`).toBe(7);
          chart.notes.forEach((n) => expect(pcOf(n.note)).toBe((pc + n.semitones) % 12));
        }
      }
    }
  });

  it('only raised minor degrees in sharp keys need double accidentals', () => {
    for (const s of SCALES) {
      for (let pc = 0; pc < 12; pc++) {
        const chart = buildChart(pc, s.id);
        if (chart.hasDoubleAccidental) {
          expect(['harmonicMinor', 'melodicMinor']).toContain(s.id);
          expect(chart.root.acc).toBe(1);
        }
      }
    }
  });
});

describe('pentatonic and blues', () => {
  it('C major pentatonic / A minor pentatonic', () => {
    expect(names(0, 'majorPentatonic')).toEqual(['C', 'D', 'E', 'G', 'A']);
    expect(names(9, 'minorPentatonic')).toEqual(['A', 'C', 'D', 'E', 'G']);
  });

  it('A blues has E♭ as ♭5', () => {
    const chart = buildChart(9, 'blues');
    expect(chart.notes.map((n) => n.name)).toEqual(['A', 'C', 'D', 'E♭', 'E', 'G']);
    expect(chart.notes.map((n) => n.interval)).toEqual(['1', '♭3', '4', '♭5', '5', '♭7']);
  });

  it('E♭ blues respells the double-flat ♭5 as A', () => {
    expect(names(3, 'blues')).toEqual(['E♭', 'G♭', 'A♭', 'A', 'B♭', 'D♭']);
  });

  it('has no diatonic chords', () => {
    expect(buildChart(0, 'majorPentatonic').triads).toEqual([]);
    expect(buildChart(0, 'blues').sevenths).toEqual([]);
  });

  it('no double accidentals in any key', () => {
    for (const id of ['majorPentatonic', 'minorPentatonic', 'blues'] as const) {
      for (let pc = 0; pc < 12; pc++) {
        for (const pref of ['auto', 'sharp', 'flat'] as const) {
          expect(buildChart(pc, id, pref).hasDoubleAccidental).toBe(false);
        }
      }
    }
  });
});

describe('intervals', () => {
  it('labels per scale', () => {
    const iv = (id: ScaleId) => buildChart(0, id).notes.map((n) => n.interval).join(' ');
    expect(iv('major')).toBe('1 2 3 4 5 6 7');
    expect(iv('minor')).toBe('1 2 ♭3 4 5 ♭6 ♭7');
    expect(iv('harmonicMinor')).toBe('1 2 ♭3 4 5 ♭6 7');
    expect(iv('melodicMinor')).toBe('1 2 ♭3 4 5 6 7');
    expect(iv('dorian')).toBe('1 2 ♭3 4 5 6 ♭7');
    expect(iv('phrygian')).toBe('1 ♭2 ♭3 4 5 ♭6 ♭7');
    expect(iv('lydian')).toBe('1 2 3 ♯4 5 6 7');
    expect(iv('mixolydian')).toBe('1 2 3 4 5 6 ♭7');
    expect(iv('locrian')).toBe('1 ♭2 ♭3 4 ♭5 ♭6 ♭7');
  });
});

describe('diatonic chords', () => {
  it('major degrees', () => {
    expect(degrees('major', 3)).toEqual(['I', 'IIm', 'IIIm', 'IV', 'V', 'VIm', 'VIIdim']);
    expect(degrees('major', 4)).toEqual(['IM7', 'IIm7', 'IIIm7', 'IVM7', 'V7', 'VIm7', 'VIIm7(♭5)']);
  });

  it('natural minor degrees', () => {
    expect(degrees('minor', 3)).toEqual(['Im', 'IIdim', '♭III', 'IVm', 'Vm', '♭VI', '♭VII']);
    expect(degrees('minor', 4)).toEqual(['Im7', 'IIm7(♭5)', '♭IIIM7', 'IVm7', 'Vm7', '♭VIM7', '♭VII7']);
  });

  it('harmonic minor degrees', () => {
    expect(degrees('harmonicMinor', 3)).toEqual(['Im', 'IIdim', '♭IIIaug', 'IVm', 'V', '♭VI', 'VIIdim']);
    expect(degrees('harmonicMinor', 4)).toEqual([
      'ImM7',
      'IIm7(♭5)',
      '♭IIIM7(♯5)',
      'IVm7',
      'V7',
      '♭VIM7',
      'VIIdim7',
    ]);
  });

  it('melodic minor degrees', () => {
    expect(degrees('melodicMinor', 3)).toEqual(['Im', 'IIm', '♭IIIaug', 'IV', 'V', 'VIdim', 'VIIdim']);
    expect(degrees('melodicMinor', 4)).toEqual([
      'ImM7',
      'IIm7',
      '♭IIIM7(♯5)',
      'IV7',
      'V7',
      'VIm7(♭5)',
      'VIIm7(♭5)',
    ]);
  });

  it('mode degrees', () => {
    expect(degrees('dorian', 3)).toEqual(['Im', 'IIm', '♭III', 'IV', 'Vm', 'VIdim', '♭VII']);
    expect(degrees('phrygian', 3)).toEqual(['Im', '♭II', '♭III', 'IVm', 'Vdim', '♭VI', '♭VIIm']);
    expect(degrees('lydian', 3)).toEqual(['I', 'II', 'IIIm', '♯IVdim', 'V', 'VIm', 'VIIm']);
    expect(degrees('mixolydian', 4)).toEqual(['I7', 'IIm7', 'IIIm7(♭5)', 'IVM7', 'Vm7', 'VIm7', '♭VIIM7']);
    expect(degrees('locrian', 3)).toEqual(['Idim', '♭II', '♭IIIm', 'IVm', '♭V', '♭VI', '♭VIIm']);
  });

  it('chord names are spelled from the scale', () => {
    expect(chords(0, 'major', 3)).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']);
    expect(chords(5, 'major', 4)).toEqual(['FM7', 'Gm7', 'Am7', 'B♭M7', 'C7', 'Dm7', 'Em7(♭5)']);
    expect(chords(6, 'major', 3)).toEqual(['F♯', 'G♯m', 'A♯m', 'B', 'C♯', 'D♯m', 'E♯dim']);
    expect(chords(9, 'harmonicMinor', 4)).toEqual(['AmM7', 'Bm7(♭5)', 'CM7(♯5)', 'Dm7', 'E7', 'FM7', 'G♯dim7']);
    expect(chords(3, 'minor', 3)).toEqual(['E♭m', 'Fdim', 'G♭', 'A♭m', 'B♭m', 'C♭', 'D♭']);
    expect(chords(10, 'dorian', 3)).toEqual(['B♭m', 'Cm', 'D♭', 'E♭', 'Fm', 'Gdim', 'A♭']);
  });

  it('chord tones are spelled in thirds', () => {
    const chart = buildChart(4, 'harmonicMinor');
    expect(chart.sevenths[4].notes.map(noteName)).toEqual(['B', 'D♯', 'F♯', 'A']);
    const fs = buildChart(6, 'major');
    expect(fs.sevenths[1].notes.map(noteName)).toEqual(['G♯', 'B', 'D♯', 'F♯']);
  });

  it('builds chords for every 7-note scale in every key without errors', () => {
    for (const s of SCALES.filter((x) => x.degrees.length === 7)) {
      for (let pc = 0; pc < 12; pc++) {
        const chart = buildChart(pc, s.id, 'sharp');
        expect(chart.triads).toHaveLength(7);
        expect(chart.sevenths).toHaveLength(7);
        // 同じ度数表記はキーによらない
        expect(chart.triads.map((c) => c.degree)).toEqual(degrees(s.id, 3));
      }
    }
  });
});

describe('key signatures', () => {
  it('labels', () => {
    expect(keySignatureLabel(0)).toBe('なし（♯・♭なし）');
    expect(keySignatureLabel(3)).toBe('♯×3（F♯・C♯・G♯）');
    expect(keySignatureLabel(-2)).toBe('♭×2（B♭・E♭）');
  });

  it('major keys around the circle of fifths', () => {
    const sig = (pc: number) => buildChart(pc, 'major').fifths;
    expect([0, 7, 2, 9, 4, 11, 6].map(sig)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect([5, 10, 3, 8, 1].map(sig)).toEqual([-1, -2, -3, -4, -5]);
    expect(buildChart(6, 'major', 'flat').fifths).toBe(-6);
  });

  it('minor and modes follow their parent major key', () => {
    expect(buildChart(9, 'minor').fifths).toBe(0);
    expect(buildChart(3, 'minor').fifths).toBe(-6);
    expect(buildChart(4, 'harmonicMinor').fifths).toBe(1); // E minor = G major
    expect(buildChart(10, 'dorian').fifths).toBe(-4); // A♭ major
    expect(buildChart(2, 'dorian').fifths).toBe(0);
    expect(buildChart(4, 'phrygian').fifths).toBe(0);
    expect(buildChart(5, 'lydian').fifths).toBe(0);
    expect(buildChart(7, 'mixolydian').fifths).toBe(0);
    expect(buildChart(11, 'locrian').fifths).toBe(0);
    expect(buildChart(9, 'blues').fifths).toBe(0);
    expect(buildChart(7, 'majorPentatonic').fifths).toBe(1);
  });
});

describe('enharmonic choice', () => {
  it('respects the user choice when it is a real key', () => {
    expect(resolveRoot(1, 'major', 'sharp')).toEqual({ root: { letter: 0, acc: 1 } }); // C♯ major, 7♯
    expect(resolveRoot(3, 'minor', 'sharp').root).toEqual({ letter: 1, acc: 1 }); // D♯ minor, 6♯
  });

  it('replaces theoretical keys with the enharmonic key', () => {
    const r = resolveRoot(3, 'major', 'sharp'); // D♯ major would need 9♯
    expect(noteName(r.root)).toBe('E♭');
    expect(r.replaced && noteName(r.replaced)).toBe('D♯');
    const g = resolveRoot(8, 'major', 'sharp'); // G♯ major 8♯
    expect(noteName(g.root)).toBe('A♭');
    const db = resolveRoot(1, 'minor', 'flat'); // D♭ minor 8♭
    expect(noteName(db.root)).toBe('C♯');
  });

  it('white keys ignore the preference', () => {
    expect(noteName(resolveRoot(4, 'major', 'flat').root)).toBe('E');
  });

  it('enharmonic()', () => {
    expect(noteName(enharmonic({ letter: 3, acc: 1 })!)).toBe('G♭');
    expect(noteName(enharmonic({ letter: 1, acc: -1 })!)).toBe('C♯');
    expect(noteName(enharmonic({ letter: 6, acc: -2 })!)).toBe('A');
  });

  it('root labels', () => {
    expect(rootLabel(0)).toBe('C');
    expect(rootLabel(1)).toBe('C♯ / D♭');
    expect(rootLabel(10)).toBe('A♯ / B♭');
  });
});

describe('related keys', () => {
  it('C major: relative A minor, parallel C minor', () => {
    const r = buildChart(0, 'major').related;
    expect(r.relative).toEqual({ name: 'Aマイナー' });
    expect(r.parallel).toEqual({ name: 'Cマイナー' });
  });

  it('A minor: relative C major, parallel A major', () => {
    const r = buildChart(9, 'minor').related;
    expect(r.relative?.name).toBe('Cメジャー');
    expect(r.parallel?.name).toBe('Aメジャー');
  });

  it('E♭ major: relative C minor, parallel E♭ minor (= D♯ minor)', () => {
    const r = buildChart(3, 'major').related;
    expect(r.relative?.name).toBe('Cマイナー');
    expect(r.parallel).toEqual({ name: 'E♭マイナー', alt: 'D♯マイナー' });
  });

  it('G♯ minor: parallel is written as A♭ major', () => {
    const r = buildChart(8, 'minor').related;
    expect(r.relative?.name).toBe('Bメジャー');
    expect(r.parallel).toEqual({ name: 'A♭メジャー', theoretical: 'G♯メジャー' });
  });

  it('F♯ major: relative D♯ minor', () => {
    const r = buildChart(6, 'major').related;
    expect(r.relative).toEqual({ name: 'D♯マイナー', alt: 'E♭マイナー' });
    expect(r.parallel?.name).toBe('F♯マイナー');
  });

  it('harmonic minor and pentatonics follow major/minor', () => {
    expect(buildChart(4, 'harmonicMinor').related.relative?.name).toBe('Gメジャー');
    expect(buildChart(7, 'majorPentatonic').related.relative?.name).toBe('Eマイナー');
    expect(buildChart(9, 'blues').related.parallel?.name).toBe('Aメジャー');
  });

  it('modes show the parent major key', () => {
    expect(buildChart(2, 'dorian').related).toEqual({ parentMajor: { name: 'Cメジャー' } });
    expect(buildChart(10, 'dorian').related.parentMajor?.name).toBe('A♭メジャー');
    expect(buildChart(6, 'lydian').rootName).toBe('G♭'); // D♭ major (5♭) rather than C♯ major (7♯)
    expect(buildChart(6, 'lydian', 'sharp').related.parentMajor).toEqual({ name: 'C♯メジャー', alt: 'D♭メジャー' });
  });
});
