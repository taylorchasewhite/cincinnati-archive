# System Architecture & WordPress Embed Protocol

## Overview

`cincinnati-archive` is a multi-project monorepo hosting interactive Cincinnati architectural & local-history research tools on **Cloudflare Pages**. Each app runs both as a full standalone visual archive and as focused, embeddable widgets scattered throughout narrative posts on `old.taylorchasewhite.com`.

## System Topology

```mermaid
flowchart LR
    subgraph GitHub["GitHub (taylorchasewhite/cincinnati-archive)"]
        Main[main branch]
        GHA[GitHub Actions CI<br/>typecheck + build]
        Main --> GHA
    end

    subgraph Cloudflare["Cloudflare (whitetc2@gmail.com)"]
        Pages[Cloudflare Pages<br/>cincinnati-archive]
        DNS[Custom Domain<br/>archive.taylorchasewhite.com]
        Pages --> DNS
    end

    subgraph WordPress["WordPress Blog (old.taylorchasewhite.com)"]
        Post[Post 174073<br/>Wilbur M. Firth Archive]
        Media[WP Media Library + Local Static Photos<br/>121 Archival Scans & 33 Auditor Photos]
        W1[iframe: ?embed=1&mode=drawings]
        W2[iframe: ?embed=1&mode=map]
        W3[iframe: ?embed=1&mode=explorer]
        W4[iframe: ?embed=1&mode=timeline]
        Post --> W1 & W2 & W3 & W4
    end

    subgraph CAGIS["Hamilton County Open Data (Enrichment Pipeline)"]
        ArcGIS[CAGIS AuditorParcelInformation<br/>Layers 15 & 17]
        Wedge[wedge1.hcauditor.org<br/>Appraisal, Transfers & Exterior Photos]
        ArcGIS --> Wedge
    end

    Main -->|Auto Deploy| Pages
    DNS --> W1 & W2 & W3 & W4
    Media -->|HTTPS Image Loads| W1 & W2 & W3
```

## Scattered Embed & Auto-Resize Protocol

Rather than forcing readers into a single monolithic box, each WordPress section embeds the same static app with a `?embed=1&mode=<view>&embedId=<id>` query string:

```mermaid
sequenceDiagram
    participant WP as WordPress Host Page (174073)
    participant App as Embedded React Widget (archive.taylorchasewhite.com)

    WP->>App: Load iframe (?embed=1&mode=map&embedId=wf-map)
    App->>App: Render focused view (no redundant header chrome)
    App->>App: ResizeObserver measures document height
    App->>WP: postMessage({ type: "cincinnati-archive:resize", embedId: "wf-map", height })
    WP->>WP: Update iframe.style.height = height + "px"
```

## Data Model (`apps/wilbur-firth/src/data/`)

```mermaid
erDiagram
    WORK {
        string id PK
        string title
        string kind "drawing | floorplan | record | commission | holding"
        boolean hasDrawing
        number year
        string style
        string neighborhood
        string address
        string builder
        string planNumber
        string copyrightId
        number lat
        number lng
    }
    AUDITOR_RECORD {
        string parcelId
        string auditorUrl
        number yearBuilt
        number finishedSqFt
        string stories
        string exteriorWall
        number bedrooms
        number fullBaths
        number fireplaces
    }
    IMAGE {
        string src
        string caption
        string category "drawing | copyright | county | historical | document"
    }
    CORPUS_RECORD {
        string id PK
        number year
        string date
        string source
        string page
        string snippet
    }
    WORK ||--o| AUDITOR_RECORD : "has parcel specs"
    WORK ||--o{ IMAGE : "has archival scans"
```

## Future Backend Path

Today the archive is 100% static JSON on Cloudflare Pages ($0 cost, zero cold start across multiple concurrent iframe embeds). If community submissions, admin curation, or live SQL queries are added later, a `.NET 10` API backed by **Neon PostgreSQL + EF Core Migrations** can be added under `services/` in this same monorepo.
