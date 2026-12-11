// Characterization tests: freeze the CURRENT behavior of soundManager.js before DEBT-09
// (SkillCard bypassing the manager) is refactored. No real audio is played.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HOSTILE_MOBS,
  BOSS_MOBS,
  MINIBOSS_MOBS,
  BASE_ASSETS,
} from '../constants/gameData';

// Records every `new Audio(src)` instead of playing it.
let created;
class FakeAudio {
  constructor(src) {
    this.src = src;
    this.volume = 1;
    this.listeners = {};
    this.play = vi.fn(() => Promise.resolve());
    this.pause = vi.fn();
    created.push(this);
  }
  addEventListener(event, fn) {
    this.listeners[event] = fn;
  }
}

// The module keeps state (BGM singleton, SFX volume): load a fresh copy per test.
let sound;
beforeEach(async () => {
  created = [];
  vi.stubGlobal('Audio', FakeAudio);
  vi.resetModules();
  sound = await import('./soundManager');
  return () => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  };
});

const publicFile = (src) => new URL(`../../public/${src}`, import.meta.url);
const fighters = () => [
  ...Object.keys(HOSTILE_MOBS),
  ...Object.keys(BOSS_MOBS),
  ...Object.keys(MINIBOSS_MOBS),
];

describe('UI sounds', () => {
  it('lists the 8 UI sounds', () => {
    expect(sound.UI_SOUND_NAMES).toEqual([
      'actioncard_left',
      'actioncard_right',
      'click',
      'death',
      'fail',
      'levelup',
      'notification',
      'successful_hit',
    ]);
  });

  it('every UI sound file exists in public/ (DEBT-24 fixed)', () => {
    sound.UI_SOUND_NAMES.forEach(sound.playUISound);
    expect(created).toHaveLength(8);
    created.forEach((a) =>
      expect(existsSync(publicFile(a.src)), a.src).toBe(true),
    );
  });

  it('plays at the SFX volume (default 0.5, then the configured one)', () => {
    sound.playClick();
    expect(created[0]).toMatchObject({
      src: 'assets/sounds/ui/click.mp3',
      volume: 0.5,
    });
    expect(created[0].play).toHaveBeenCalledOnce();
    sound.setSfxVolume(0.2);
    sound.playFail();
    expect(created[1].volume).toBe(0.2);
    expect(sound.getSfxVolume()).toBe(0.2);
  });

  it('unknown sound name plays nothing', () => {
    sound.playUISound('nope');
    expect(created).toHaveLength(0);
  });

  it('achievement reuses the notification sound', () => {
    sound.playAchievement();
    expect(created[0].src).toBe('assets/sounds/ui/notification.mp3');
  });

  it('a rejected play() is swallowed silently (DEBT-19: no log, no feedback)', async () => {
    vi.stubGlobal(
      'Audio',
      class extends FakeAudio {
        constructor(src) {
          super(src);
          this.play = vi.fn(() =>
            Promise.reject(new Error('autoplay blocked')),
          );
        }
      },
    );
    expect(() => sound.playClick()).not.toThrow();
    await Promise.resolve();
  });
});

describe('mob sounds', () => {
  it('maps display names to folders', () => {
    sound.playMobHurt('Enderman');
    sound.playMobDeath('Magma Cube');
    expect(created.map((a) => a.src)).toEqual([
      'assets/sounds/mob/endermen/hurt.mp3',
      'assets/sounds/mob/magmacube/death.mp3',
    ]);
  });

  it('unmapped mob plays nothing', () => {
    sound.playMobHurt('Herobrine');
    expect(created).toHaveLength(0);
  });

  it('DEBT-25 fixed: a missing hurt/death file falls back once to the other one', () => {
    sound.playMobDeath('Magma Cube');
    created[0].listeners.error();
    expect(created.map((a) => a.src)).toEqual([
      'assets/sounds/mob/magmacube/death.mp3',
      'assets/sounds/mob/magmacube/hurt.mp3',
    ]);
    expect(created[1].listeners.error).toBeUndefined();
    expect(created[1].play).toHaveBeenCalled();
  });

  it('DEBT-25 remaining: these fighting mobs have no sound file at all (needs new assets)', () => {
    const silent = fighters().filter((m) => {
      sound.playMobHurt(m);
      const hurt = created.pop()?.src; // undefined: mob not in MOB_FOLDER_MAP
      return (
        !hurt ||
        ![hurt, hurt.replace('/hurt.', '/death.')].some((src) =>
          existsSync(publicFile(src)),
        )
      );
    });
    expect(silent).toEqual([
      'Bogged',
      'Breeze',
      'Parched',
      'Witch',
      'Herobrine',
      'Warden',
      'Creaking',
    ]);
  });
});

describe('axolotl notes (Simon game)', () => {
  it('every axolotl color plays its own existing note at the SFX volume', () => {
    Object.keys(BASE_ASSETS.axolotls).forEach(sound.playAxolotlNote);
    const notes = created.map((a) => a.src);
    expect(new Set(notes).size).toBe(8);
    notes.forEach((src) => expect(existsSync(publicFile(src)), src).toBe(true));
    expect(created[0].volume).toBe(0.5);
  });

  it('unknown color plays a click instead', () => {
    sound.playAxolotlNote('Purple');
    expect(created.map((a) => a.src)).toEqual(['assets/sounds/ui/click.mp3']);
  });

  it('a note that cannot play falls back to a click', async () => {
    vi.stubGlobal(
      'Audio',
      class extends FakeAudio {
        constructor(src) {
          super(src);
          this.play = vi.fn(() =>
            src.includes('axolotl')
              ? Promise.reject(new Error('missing'))
              : Promise.resolve(),
          );
        }
      },
    );
    sound.playAxolotlNote('Pink');
    await vi.waitFor(() =>
      expect(created.map((a) => a.src)).toEqual([
        'assets/sounds/axolotl/c4.mp3',
        'assets/sounds/ui/click.mp3',
      ]),
    );
  });
});

describe('DEBT-09: soundManager is the only place that creates Audio', () => {
  it('no other source file calls new Audio', () => {
    const dir = new URL('../', import.meta.url);
    const offenders = readdirSync(dir, { recursive: true })
      .filter(
        (f) =>
          /\.jsx?$/.test(f) &&
          !f.endsWith('.test.js') &&
          !f.endsWith('soundManager.js'),
      )
      .filter((f) =>
        readFileSync(new URL(f.replaceAll('\\', '/'), dir), 'utf8').includes(
          'new Audio',
        ),
      );
    expect(offenders).toEqual([]);
  });
});

describe('BGM manager', () => {
  it('is a singleton with default volume 0.3, not playing', () => {
    const bgm = sound.getBGMManager();
    expect(sound.getBGMManager()).toBe(bgm);
    expect(bgm).toMatchObject({ volume: 0.3, isPlaying: false, audio: null });
  });

  it('play() picks an existing track at the BGM volume and reuses the same Audio', () => {
    const bgm = sound.getBGMManager();
    bgm.setVolume(0.7);
    bgm.play();
    bgm.play();
    expect(created).toHaveLength(1);
    expect(created[0].volume).toBe(0.7);
    expect(existsSync(publicFile(created[0].src)), created[0].src).toBe(true);
    expect(bgm.isPlaying).toBe(true);
  });

  it('never repeats the same track twice in a row when a track ends', () => {
    const bgm = sound.getBGMManager();
    bgm.play();
    for (let i = 0; i < 30; i++) {
      const before = bgm.currentTrackIndex;
      created[0].listeners.ended();
      expect(bgm.currentTrackIndex).not.toBe(before);
    }
  });

  it('toggle() pauses then resumes', () => {
    const bgm = sound.getBGMManager();
    bgm.play();
    bgm.toggle();
    expect(bgm.isPlaying).toBe(false);
    expect(created[0].pause).toHaveBeenCalledOnce();
    bgm.toggle();
    expect(bgm.isPlaying).toBe(true);
  });

  it('setTracks() switches the playing music to the theme playlist, and back to all tracks', () => {
    const bgm = sound.getBGMManager();
    bgm.play();
    bgm.setTracks(['assets/sounds/bgm/piano2.mp3']);
    expect(created[0].src).toBe('assets/sounds/bgm/piano2.mp3');
    created[0].listeners.ended();
    expect(created[0].src).toBe('assets/sounds/bgm/piano2.mp3');
    bgm.setTracks(undefined);
    expect(bgm.tracks).toHaveLength(6);
  });

  it('setVolume() applies live to the playing track', () => {
    const bgm = sound.getBGMManager();
    bgm.play();
    bgm.setVolume(0.1);
    expect(created[0].volume).toBe(0.1);
  });
});
