# 0008 - Apply Rate Limiting to Scanning API
**Date:**   04/06/2025
**Status:** {Proposed -> Defered as not in scope of MVP}  

## Summary  
To guard against abuse of the powerful scanning endpoint, **we added per-IP and per-user rate limits at the API Gateway**, accepting occasional 429s for heavy users.

## Context  
* Scans can hammer DB and external APIs.  
* Free-tier business model assumes “fair use”.  
* Alternatives: paywall only, unlimited access.

## Decision  
60 req/min per authenticated user, 20 req/min per anonymous IP. Burst-bucket token algorithm; HTTP 429 + `Retry-After` on excess.

## Consequences  
**Advantages** predictable load; lever for paid tiers.  
**Disadvantages** support tickets for legitimate power users; dashboard needed.
