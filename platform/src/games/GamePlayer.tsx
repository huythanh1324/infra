import type { GameSpec } from '../data/types';
import { Build } from './Build';
import { Fix } from './Fix';
import { QuickFire } from './QuickFire';
import { Simulate } from './Simulate';
import { Terminal } from './Terminal';

export const GAME_TYPE_LABEL: Record<GameSpec['type'], string> = {
  build: 'Build it',
  fix: 'Fix it',
  simulate: 'Simulate it',
  quickfire: 'Quick-fire',
  terminal: 'Command line',
};

export function GamePlayer({ spec, onFinish }: { spec: GameSpec; onFinish: (score: number) => void }) {
  switch (spec.type) {
    case 'quickfire':
      return <QuickFire spec={spec} onFinish={onFinish} />;
    case 'build':
      return <Build spec={spec} onFinish={onFinish} />;
    case 'fix':
      return <Fix spec={spec} onFinish={onFinish} />;
    case 'simulate':
      return <Simulate spec={spec} onFinish={onFinish} />;
    case 'terminal':
      return <Terminal spec={spec} onFinish={onFinish} />;
  }
}
