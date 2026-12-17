/**
 * Module games made with the Game-Anything skills (see /games at the repo root).
 * Each one is a standalone page copied to public/games/<module id>/ at build time
 * by scripts/sync-games.mjs. A module listed here plays this game instead of its
 * older built-in game spec.
 */
export interface GaGame {
  title: string;
  intro: string;
  genre: string;
}

export const GA_GAMES: Record<string, GaGame> = {
  '2.3': {
    title: 'Cluster Captain',
    genre: 'Scheduling puzzle',
    intro: 'Be the Kubernetes scheduler for 12 ticks. Fit pods where their requests fit, spread replicas, and survive traffic surges and node failures.',
  },
  '3.2': {
    title: 'Error Budget',
    genre: 'Strategy',
    intro: 'Run a service for a quarter. Ship the roadmap with big-bang releases or canaries without burning through your 99.9% SLO error budget.',
  },
  '5.3': {
    title: 'Retrieval Run',
    genre: 'Retrieval puzzle',
    intro: 'Be the retriever. Pick chunks by embedding similarity, keep them inside the context window, and keep the model from hallucinating.',
  },
};

export const gaGameUrl = (moduleId: string) => `games/${moduleId}/index.html`;
