# 0004 - Adopt JWT for Stateless Authentication
**Date:** 20/05/2025
**Status:** Accepted  

## Summary  
In the context of securing requests across horizontally-scaled services, facing session stickiness issues, **we adopted JSON Web Tokens (JWT)** to enable stateless auth, accepting harder revocation logic.

## Context  
* LB may send sequential requests to different pods.  
* Services written in Python and Node - need common scheme.  
* Alternatives: Redis session store, opaque tokens.

## Decision  
Auth service issues HS256 JWTs (15 min TTL) plus refresh token; other services validate locally.

## Consequences  
**Advantages** no shared session DB; linear scaling.  
**Disadvantages** blacklist table & clock skew handling required.
