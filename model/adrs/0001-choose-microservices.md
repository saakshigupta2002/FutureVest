# 0001 - Choose Microservices Architecture
**Date:** 03/05/2025
**Status:** Accepted  

## Summary  
In the context of building a feature-rich stock-analysis platform for investors, facing high-priority quality attributes of scalability and extensibility, **we decided to decompose FutureVest into independent micro-services**, to achieve fault-isolation and independent scaling of hot paths, accepting the operational complexity of a distributed system.

## Context  
* MVP must handle traffic spikes at US-market open.  
* Road-map includes plug-in features (alerts, sentiment, comparisons).  
* Team already uses Docker and has prior practicals on container orchestration.  
* Quality attributes ranked: **Extensibility > Scalability > Reliability > Security**.  
* Alternatives: Monolith, Layered monolith, SOA.

## Decision  
Break the back-end into discrete services (Auth, Stocks, Watchlist, Charts, Alerts).  
Each runs its own container and communicates via REST/JSON, fronted by an API gateway.

## Consequences  
**Advantages**  
* Horizontal autoscaling of individual services reduces cloud spend.  
* Faults (e.g. yFinance outage) are isolated; other services stay online.  
* Clear bounded contexts enable rapid feature drops.

**Neutral**  
* Requires service-contract discipline (OpenAPI).  

**Disadvantages**  
* More DevOps overhead (CI/CD per service, observability, tracing).  
* Network hops add latency (~20 ms per call).
