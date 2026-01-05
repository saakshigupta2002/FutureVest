# 0003 - Use PostgreSQL for User & Watchlist Data
**Date:** 09/05/2025
**Status:** Accepted  

## Summary  
In the context of persisting structured account and watch-list data, facing the need for ACID guarantees, **we chose PostgreSQL** to ensure transactional integrity, accepting heavier ops versus NoSQL and SQLite.

## Context  
* Needs unique email/username constraints.  
* Atomic add/remove watch-list operations.  
* Team comfortable with Postgres + SQLAlchemy.  
* Alternatives: MongoDB, DynamoDB, SQLite.

## Decision  
Managed Postgres 15 (local: Docker) with separate schemas for Auth & Watchlist.

## Consequences  
**Advantages** strong consistency, extensions (PGCrypto, RLS).  
**Disadvantages** schema migrations required; vertical scaling limits without sharding.
