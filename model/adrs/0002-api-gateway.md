# 0002 - Introduce API Gateway for Service Aggregation
**Date:** 04/05/2025
**Status:** Accepted  

## Summary  
In the context of exposing multiple micro-services to a SPA, facing the need for centralised authentication, rate-limiting and versioning, **we decided to add an edge API Gateway**, to achieve a single entry-point and unified security, accepting a minor latency increase.

## Context  
* Client should not track individual service URLs.  
* JWT validation must be uniform.  
* Future mobile app will reuse the same API surface.  
* Alternatives: client-side discovery, Nginx reverse proxy only.

## Decision  
Deploy AWS API Gateway (dev: Traefik) as the public endpoint; route `/auth/*`, `/stocks/*`, etc., perform JWT checks, add CORS headers, emit structured logs.

## Consequences  
**Advantages**  
* One TLS termination; easier certificate management.  
* Centralised throttling and blue/green deployment per path.  

**Disadvantages**  
* Extra ~15 ms hop.  
* Misconfiguration could become a SPOF (mitigated via multi-AZ).
