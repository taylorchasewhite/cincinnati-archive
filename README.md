# Cincinnati Archive

An umbrella monorepo for interactive visual archives, architectural catalogs, and historic neighborhood maps of Greater Cincinnati — built for standalone browsing and modular embedding inside [taylorchasewhite.com](https://old.taylorchasewhite.com).

## Projects

| App | Path | Description | Live URL |
| --- | --- | --- | --- |
| **Wilbur M. Firth Archive** | [`apps/wilbur-firth`](apps/wilbur-firth) | Interactive visual repository of architect Wilbur M. Firth's drawings, floor plans, U.S. Copyright Office registrations, Cincinnati map pins, multi-decade county exterior photos, and 606-record press timeline (1912–1996). | `https://archive.taylorchasewhite.com` / `https://cincinnati-archive.pages.dev` |

## Documentation

See [`docs/README.md`](docs/README.md) for system architecture, scattered WordPress embed protocol, data schemas, and Cloudflare Pages CI/CD documentation.

## Local Development

```bash
cd apps/wilbur-firth
npm install
npm run dev
```

## Embed Modes (Wilbur M. Firth)

The Wilbur Firth app supports focused, iframe-friendly widget modes via query parameters (with automatic `postMessage` height resizing):

- Full standalone app: `/`
- Featured Drawings Gallery: `/?embed=1&mode=drawings`
- Interactive Cincinnati Map & Detail Drawer: `/?embed=1&mode=map`
- Searchable Works & Copyright Catalog (Cards + Table): `/?embed=1&mode=explorer`
- Career Timeline & 606-Record Press Index: `/?embed=1&mode=timeline`
