// @vitest-environment jsdom
// Renders every translated component in French: a string still hardcoded in English would show up here.
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import LanguageProvider from '../i18n/LanguageProvider';
import { STORAGE_KEY } from '../i18n';
import { getDefaultStats } from '../utils/achievementUtils';
import SettingsDrawer from './drawers/SettingsDrawer';
import CosmeticsDrawer from './drawers/CosmeticsDrawer';
import MenuDrawer from './drawers/MenuDrawer';
import ResetModal from './modals/ResetModal';
import BugReportModal from './modals/BugReportModal';
import ParentalVerificationModal from './ui/ParentalVerificationModal';
import AchievementToast from './ui/AchievementToast';

const SKILLS = Object.fromEntries(
  ['reading', 'math', 'writing', 'cleaning', 'memory', 'patterns'].map((id) => [
    id,
    { level: 25, xp: 0 },
  ]),
);
const inFrench = (ui) => render(<LanguageProvider>{ui}</LanguageProvider>);
const text = () => document.body.textContent;

beforeEach(() => localStorage.setItem(STORAGE_KEY, 'fr'));
afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('components in French', () => {
  it('SettingsDrawer', () => {
    inFrench(
      <SettingsDrawer
        isOpen
        bgmVol={0.3}
        setBgmVol={vi.fn()}
        sfxVol={0.5}
        setSfxVol={vi.fn()}
        currentProfile={1}
        profileNames={{ 1: 'A', 2: 'B', 3: 'C' }}
        getProfileStats={() => null}
        parentStatus={{ 1: true }}
        currentSkills={SKILLS}
        onReset={vi.fn()}
        onSwitchProfile={vi.fn()}
        onRenameProfile={vi.fn()}
        onParentVerified={vi.fn()}
      />,
    );
    for (const s of [
      'Paramètres',
      'Choisir une partie',
      'Réglages audio',
      'Volume de la musique',
      'Volume des effets',
      'Zone de danger',
      'EFFACER LA PROGRESSION DU PROFIL',
      'Parent ?',
      'NIV.',
      'Compétences',
    ])
      expect(text()).toContain(s);
  });

  it('ResetModal asks for the translated confirmation word', () => {
    const onConfirm = vi.fn();
    inFrench(<ResetModal isOpen onClose={vi.fn()} onConfirm={onConfirm} />);
    for (const s of [
      'Effacer la progression ?',
      "C'est définitif !",
      'Tape',
      'pour confirmer :',
      'Annuler',
    ])
      expect(text()).toContain(s);
    const input = document.querySelector('input');
    fireEvent.change(input, { target: { value: 'EFFACER' } });
    fireEvent.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(onConfirm).toHaveBeenCalled();
  });

  it('ResetModal shows the translated error', () => {
    inFrench(<ResetModal isOpen onClose={vi.fn()} onConfirm={vi.fn()} />);
    fireEvent.submit(document.querySelector('form'));
    expect(text()).toContain('Tape EFFACER pour confirmer.');
  });

  it('ParentalVerificationModal expects the French answer', () => {
    const onVerified = vi.fn();
    inFrench(
      <ParentalVerificationModal
        isOpen
        onClose={vi.fn()}
        onVerified={onVerified}
      />,
    );
    expect(text()).toContain("Qu'est-ce que c'est ?");
    fireEvent.change(document.querySelector('input'), {
      target: { value: 'DISQUETTE' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
    expect(onVerified).toHaveBeenCalled();
  });

  it('CosmeticsDrawer', () => {
    inFrench(
      <CosmeticsDrawer
        isOpen
        activeTheme="minecraft"
        setActiveTheme={vi.fn()}
        selectedBorder="solid"
        setSelectedBorder={vi.fn()}
        borderColor="#FFD700"
        setBorderColor={vi.fn()}
        unlockedBorders={['Wood']}
        unlockedAchievements={['speed_demon']}
      />,
    );
    for (const s of [
      'Thèmes et cosmétiques',
      'Choix du thème',
      'Effets de bordure',
      'ACTIF',
      'Éclat doré éternel',
      'Badge Pierre requis',
      'Gagne le badge Pierre pour débloquer cet effet',
      'Câble sous tension',
      'Démon de la vitesse',
      '✓ Débloqué',
      '✗ Verrouillé',
    ])
      expect(text()).toContain(s);
  });

  it('MenuDrawer', () => {
    const stats = { ...getDefaultStats(), phantomsCaught: 5 };
    inFrench(<MenuDrawer isOpen skills={SKILLS} stats={stats} />);
    for (const s of [
      'Succès',
      'Niveau total :',
      'Badges :',
      'LECTURE',
      'Niv. 25',
      'Succès spéciaux',
      'Chasseur de fantômes de bronze',
      'Attrape des Phantoms',
      'Progression : 5',
      'Suivant : 10',
      'Suivant : Argent',
      'Premiers pas',
    ])
      expect(text()).toContain(s);
  });

  it('MenuDrawer at the last tier', () => {
    inFrench(
      <MenuDrawer
        isOpen
        skills={SKILLS}
        stats={{ ...getDefaultStats(), phantomsCaught: 100 }}
      />,
    );
    expect(text()).toContain('RANG MAXIMUM ATTEINT !');
    expect(text()).toContain('Chasseur de fantômes mythique');
  });

  it('AchievementToast, tiered and one-time', () => {
    inFrench(<AchievementToast achievementId="phantom_hunter" tierIndex={1} />);
    for (const s of [
      'SUCCÈS DÉBLOQUÉ !',
      "Chasseur de fantômes d'argent",
      'Rang Argent',
    ])
      expect(text()).toContain(s);
    cleanup();
    inFrench(<AchievementToast achievementId="ouch" />);
    expect(text()).toContain('Aïe !');
  });

  it('BugReportModal', () => {
    inFrench(<BugReportModal isOpen onClose={vi.fn()} />);
    for (const s of [
      'Tu as trouvé un bug ?',
      "Que s'est-il passé ?",
      "Captures d'écran (5 max.)",
      'Joindre ma sauvegarde',
      'Envoyer',
    ])
      expect(text()).toContain(s);
  });
});
