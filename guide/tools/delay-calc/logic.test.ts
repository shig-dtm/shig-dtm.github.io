import { describe, expect, it } from 'vitest';
import {
  addTap,
  barMs,
  bpmFromMs,
  bpmFromTaps,
  findMeter,
  findNote,
  formatBpm,
  formatHz,
  formatMs,
  msToHz,
  msToSamples,
  noteMs,
  noteTable,
  parseBpm,
  parsePositive,
  preDelayOptions,
  quarterMs,
  quartersPerBar,
  reverbTails,
  roundTo,
  NOTE_VALUES,
  TAP_MAX,
  TAP_RESET_MS,
} from './logic';

const n = findNote;

describe('note lengths', () => {
  it('quarter note = 60000 / BPM', () => {
    expect(quarterMs(120)).toBe(500);
    expect(quarterMs(60)).toBe(1000);
    expect(quarterMs(90)).toBeCloseTo(666.667, 3);
  });

  it('matches the worked example at BPM 120', () => {
    expect(noteMs(120, n('1'))).toBe(2000);
    expect(noteMs(120, n('2'))).toBe(1000);
    expect(noteMs(120, n('4'))).toBe(500);
    expect(noteMs(120, n('8'))).toBe(250);
    expect(noteMs(120, n('16'))).toBe(125);
    expect(noteMs(120, n('32'))).toBe(62.5);
    expect(noteMs(120, n('64'))).toBe(31.25);
    expect(noteMs(120, n('8'), 'dotted')).toBe(375);
    expect(noteMs(120, n('8'), 'triplet')).toBeCloseTo(166.667, 3);
    expect(noteMs(120, n('4'), 'triplet')).toBeCloseTo(333.333, 3);
    expect(noteMs(120, n('4'), 'dotted')).toBe(750);
  });

  it('dotted is 1.5x and triplet is 2/3 of the plain note at any tempo', () => {
    for (const bpm of [20, 87.5, 140, 400]) {
      for (const note of NOTE_VALUES) {
        const plain = noteMs(bpm, note);
        expect(noteMs(bpm, note, 'dotted')).toBeCloseTo(plain * 1.5, 9);
        expect(noteMs(bpm, note, 'triplet')).toBeCloseTo((plain * 2) / 3, 9);
      }
    }
  });

  it('three triplet 8ths fill one quarter note', () => {
    expect(noteMs(97, n('8'), 'triplet') * 3).toBeCloseTo(quarterMs(97), 9);
  });

  it('falls back to a quarter note for an unknown id', () => {
    expect(findNote('7').id).toBe('4');
  });
});

describe('Hz and samples', () => {
  it('Hz is the rate whose period equals the length', () => {
    expect(msToHz(500)).toBe(2);
    expect(msToHz(2000)).toBe(0.5);
    expect(msToHz(noteMs(120, n('16')))).toBe(8);
  });

  it('samples are rounded to whole samples', () => {
    expect(msToSamples(500, 44100)).toBe(22050);
    expect(msToSamples(500, 48000)).toBe(24000);
    expect(msToSamples(375, 44100)).toBe(16538); // 16537.5 → 16538
    expect(msToSamples(noteMs(120, n('8'), 'triplet'), 48000)).toBe(8000);
    expect(msToSamples(noteMs(120, n('8'), 'triplet'), 44100)).toBe(7350);
  });
});

describe('bar length', () => {
  it('counts quarter notes per bar for each meter', () => {
    expect(quartersPerBar(findMeter('4/4'))).toBe(4);
    expect(quartersPerBar(findMeter('3/4'))).toBe(3);
    expect(quartersPerBar(findMeter('6/8'))).toBe(3);
  });

  it('bar ms for meters at BPM 120 (quarter-note pulse)', () => {
    expect(barMs(120, findMeter('4/4'))).toBe(2000);
    expect(barMs(120, findMeter('3/4'))).toBe(1500);
    expect(barMs(120, findMeter('6/8'))).toBe(1500);
    expect(barMs(90, findMeter('4/4'))).toBeCloseTo(2666.667, 3);
  });

  it('unknown meter falls back to 4/4', () => {
    expect(findMeter('5/4').id).toBe('4/4');
  });
});

describe('reverse calculation', () => {
  it('ms → BPM for a given note value', () => {
    expect(bpmFromMs(375, n('8'), 'dotted')).toBe(120);
    expect(bpmFromMs(375, n('8'))).toBe(80);
    expect(bpmFromMs(500, n('4'))).toBe(120);
    expect(bpmFromMs(250, n('8'))).toBe(120);
    expect(bpmFromMs(1000 / 6, n('8'), 'triplet')).toBeCloseTo(120, 9);
  });

  it('round-trips with noteMs', () => {
    for (const bpm of [33, 98.5, 174]) {
      for (const note of NOTE_VALUES) {
        for (const v of ['normal', 'dotted', 'triplet'] as const) {
          expect(bpmFromMs(noteMs(bpm, note, v), note, v)).toBeCloseTo(bpm, 9);
        }
      }
    }
  });
});

describe('rounding and formatting', () => {
  it('roundTo rounds half up despite float error', () => {
    expect(roundTo(1.005, 2)).toBe(1.01);
    expect(roundTo(166.666666, 1)).toBe(166.7);
    expect(roundTo(31.25, 1)).toBe(31.3);
    expect(roundTo(2, 3)).toBe(2);
  });

  it('formats ms with one decimal', () => {
    expect(formatMs(375)).toBe('375.0');
    expect(formatMs(1000 / 6)).toBe('166.7');
    expect(formatMs(31.25)).toBe('31.3');
  });

  it('formats Hz with 3 decimals below 1 Hz and 2 otherwise', () => {
    expect(formatHz(0.5)).toBe('0.500');
    expect(formatHz(1 / 12)).toBe('0.083');
    expect(formatHz(2)).toBe('2.00');
    expect(formatHz(1000 / 375)).toBe('2.67');
  });

  it('formats BPM without trailing zeros', () => {
    expect(formatBpm(120)).toBe('120');
    expect(formatBpm(120.5)).toBe('120.5');
    expect(formatBpm(60000 / 498)).toBe('120.48');
  });
});

describe('input parsing', () => {
  it('accepts decimals and full-width digits within range', () => {
    expect(parseBpm('120')).toBe(120);
    expect(parseBpm(' 98.5 ')).toBe(98.5);
    expect(parseBpm('１２８')).toBe(128);
    expect(parseBpm('１２０．５')).toBe(120.5);
    expect(parseBpm('20')).toBe(20);
    expect(parseBpm('400')).toBe(400);
  });

  it('rejects out-of-range or non-numeric input', () => {
    expect(parseBpm('19.9')).toBeNull();
    expect(parseBpm('401')).toBeNull();
    expect(parseBpm('')).toBeNull();
    expect(parseBpm('abc')).toBeNull();
    expect(parseBpm('-120')).toBeNull();
    expect(parseBpm('1e2')).toBeNull();
  });

  it('parsePositive accepts only positive numbers', () => {
    expect(parsePositive('375')).toBe(375);
    expect(parsePositive('.5')).toBe(0.5);
    expect(parsePositive('0')).toBeNull();
    expect(parsePositive('x')).toBeNull();
  });
});

describe('tap tempo', () => {
  it('needs at least two taps', () => {
    expect(bpmFromTaps([])).toBeNull();
    expect(bpmFromTaps([1000])).toBeNull();
  });

  it('averages the intervals of recent taps', () => {
    let taps: number[] = [];
    for (const t of [0, 500, 1000, 1500]) taps = addTap(taps, t);
    expect(bpmFromTaps(taps)).toBe(120);
    taps = [];
    for (const t of [0, 480, 1000, 1500]) taps = addTap(taps, t); // average 500ms
    expect(bpmFromTaps(taps)).toBe(120);
  });

  it('starts over after a pause', () => {
    let taps = [0, 500, 1000];
    taps = addTap(taps, 1000 + TAP_RESET_MS + 1);
    expect(taps).toEqual([1000 + TAP_RESET_MS + 1]);
    expect(bpmFromTaps(taps)).toBeNull();
  });

  it('starts over if the clock goes backwards', () => {
    expect(addTap([1000], 500)).toEqual([500]);
  });

  it('keeps only the most recent taps', () => {
    let taps: number[] = [];
    // slow taps first (600ms), then faster (400ms): the slow ones roll out of the window
    for (let i = 0; i < 5; i++) taps = addTap(taps, i * 600);
    const start = 4 * 600;
    for (let i = 1; i <= TAP_MAX; i++) taps = addTap(taps, start + i * 400);
    expect(taps.length).toBe(TAP_MAX);
    expect(bpmFromTaps(taps)).toBe(150);
  });
});

describe('table and reverb helper', () => {
  it('builds 7 rows x 3 variants', () => {
    const rows = noteTable(120);
    expect(rows.length).toBe(7);
    for (const r of rows) expect(r.cells.map((c) => c.variant)).toEqual(['normal', 'dotted', 'triplet']);
    const eighth = rows.find((r) => r.note.id === '8')!;
    expect(eighth.cells[1].ms).toBe(375);
    expect(eighth.cells[0].hz).toBe(4);
  });

  it('pre-delay options are a 64th and a 32nd note', () => {
    expect(preDelayOptions(120).map((p) => p.ms)).toEqual([31.25, 62.5]);
  });

  it('decay fits the remaining time after the pre-delay', () => {
    const tails = reverbTails(120, findMeter('4/4'), 31.25);
    expect(tails.map((t) => t.totalMs)).toEqual([1000, 2000, 4000]);
    expect(tails.map((t) => t.decayMs)).toEqual([968.75, 1968.75, 3968.75]);
    const waltz = reverbTails(120, findMeter('3/4'), 0);
    expect(waltz[1].decayMs).toBe(1500);
  });

  it('never suggests a negative decay', () => {
    expect(reverbTails(400, findMeter('4/4'), 5000)[0].decayMs).toBe(0);
  });
});
