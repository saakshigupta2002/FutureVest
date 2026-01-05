# 0006 - Modular React with Lazy Loading
**Date:** 22/05/2025
**Status:** Accepted  

## Summary  
To keep first-paint fast and allow UI add-ons, **we split the React SPA into feature-based, lazy-loaded chunks**, accepting added routing complexity.

## Context  
* Initial bundle size must stay <200 KB.  
* Upcoming pages: Sentiment, Comparison.  
* React Router v6 + Suspense supports `import()`.

## Decision  
Feature folders (Auth, Search, Watchlist, Charts); Webpack code-splitting; skeleton placeholders during chunk load.

## Consequences  
**Advantages** faster mobile load; new pages ship in isolated chunks.  
**Disadvantages** more intricate error boundaries; potential cache misses.
