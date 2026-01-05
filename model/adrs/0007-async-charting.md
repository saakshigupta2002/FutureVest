# 0007 - Move Chart Rendering to an Async Service
**Date:** 02/06/2025
**Status:** Proposed -> Rejected  

## Summary  
Because synchronous chart rendering spiked CPU under load, **we extracted chart generation to an asynchronous worker service with SQS + S3 cache**, accepting slight first-view delay.

## Context  
* k6 tests: Charts endpoint bottleneck at 800 VU.  
* Rendering library (mplfinance) CPU-heavy.  
* Alternatives: nightly prerender all charts; keep synchronous.

## Decision  
Submit render jobs to SQS; workers produce PNG/SVG in S3; frontend polls, then caches 5 min.

## Consequences  
**Advantages** p95 latency under 500 ms at 1 000 VU.  
**Disadvantages** extra components (queue, worker, storage) to maintain.
