# 0005 - Fallback Strategy for External Stock-Price APIs
**Date:** 22/05/2025
**Status:** Accepted  

## Summary  
In the context of guaranteeing reliable price feeds, facing provider outages, **we implemented dual-API fallback** (yFinance ➜ Finnhub) to reach ≥99.93 % data availability, accepting mapping overhead.

## Context  
* yFinance free-tier throttles at peak times.  
* Reliability ASR demands graceful degradation.  
* Alternatives: cache-only mode, bubble-up error.

## Decision  
Stocks service retries once then switches to backup, mapping fields to a common DTO; Prometheus alert on repeated failures.

## Consequences  
**Advantages** no visible downtime; provider reliability metrics captured.  
**Disadvantages** possible data precision mismatch; extra API costs.
