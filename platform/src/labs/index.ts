import type { LabSpec } from './types';
import { labs1 } from './labs1';
import { labs2 } from './labs2';
import { labs3 } from './labs3';
import { labs4 } from './labs4';
import { labs5 } from './labs5';
import { labs6 } from './labs6';
import { labs7 } from './labs7';
import { labs8 } from './labs8';
import { labs9 } from './labs9';

/** One 3D lab per module, keyed by module id ("2.3"). */
export const LABS: Record<string, LabSpec> = {
  ...labs1, ...labs2, ...labs3, ...labs4, ...labs5, ...labs6, ...labs7, ...labs8, ...labs9,
};
