# 🌾 Ag-Iters-V3

A production-ready **Next.js 14 + TypeScript** application scaffolded with strict **Clean Architecture** principles. Every source file lives in its correct layer; dependency rules are enforced by ESLint, TypeScript path aliases, and the architectural contracts in each layer's `CLAUDE.md`.

---

## ✨ Tech Stack

| Tool | Purpose |
|---|---|
| **Next.js 14** (App Router) | Full-stack React framework |
| **TypeScript 5** | Static typing with strict mode |
| **ESLint** | Linting + import boundary enforcement |
| **Prettier** | Opinionated code formatting |
| **Jest + ts-jest** | Unit & integration testing |

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9 (or pnpm / yarn)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env.local

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js in development mode |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run format` | Format all source files with Prettier |
| `npm run format:check` | Check formatting without writing |
| `npm run type-check` | Run TypeScript compiler (no emit) |
| `npm test` | Run all Jest tests |
| `npm run test:watch` | Jest in watch mode |
| `npm run test:coverage` | Generate coverage report |

---

## 🔌 REST API

The application exposes the following JSON API routes under `/api`:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/posts` | List all published posts |
| `POST` | `/api/posts` | Create a new post (draft) |
| `GET` | `/api/posts/:slug` | Get a post by URL slug |
| `POST` | `/api/posts/:slug/publish` | Publish a draft post |
| `POST` | `/api/users` | Create a new user |
| `GET` | `/api/users/:id` | Get a user by ID |

### Example — Create a user

```bash
curl -X POST http://localhost:3000/api/users \
  -H 'Content-Type: application/json' \
  -d '{"name": "Alice", "email": "alice@example.com", "role": "author"}'
```

### Example — Create a post

```bash
curl -X POST http://localhost:3000/api/posts \
  -H 'Content-Type: application/json' \
  -d '{"title": "Hello World", "content": "My first post.", "authorId": "<user-id>"}'
```

---

## 🏛️ Clean Architecture

The project enforces a strict four-layer architecture. Dependencies **only point inward**:

```
interfaces → application → domain
infrastructure → application → domain
```

### Layer Overview

```
src/
├── domain/           ← The heart — pure business logic, zero dependencies
│   ├── entities/         Post, User
│   ├── value-objects/    UniqueId, Email, Slug
│   ├── repositories/     IPostRepository, IUserRepository (interfaces)
│   ├── services/         SlugGeneratorService (domain service)
│   └── exceptions/       DomainException, ValidationException, NotFoundException
│
├── application/      ← Orchestration — use cases + DTOs, no I/O
│   ├── use-cases/
│   │   ├── post/         CreatePost, GetPostBySlug, ListPublished, PublishPost
│   │   └── user/         CreateUser, GetUserById
│   ├── dtos/             PostDto, UserDto (input & output shapes)
│   ├── mappers/          PostMapper, UserMapper
│   └── ports/            IIdGenerator
│
├── infrastructure/   ← Concrete implementations of domain interfaces
│   ├── persistence/      InMemoryPostRepository, InMemoryUserRepository
│   ├── id/               CryptoIdGenerator
│   └── container.ts      Composition root — wires everything together
│
└── interfaces/       ← Entry points — thin HTTP handlers
    └── http/
        └── helpers/      apiResponse (ok, created, handleError)
```

### The Dependency Rule

| Layer | May import from | Must NOT import from |
|---|---|---|
| `domain` | itself only | everything else |
| `application` | `domain`, itself | `infrastructure`, `interfaces` |
| `infrastructure` | `domain`, `application`, itself | `interfaces` |
| `interfaces` | `application`, itself | `domain`, `infrastructure` |

This rule is enforced at lint time by the `import/no-restricted-paths` ESLint rule.

### Why this matters

- **domain** can be unit-tested with zero mocks — it has no I/O.
- **application** use cases depend only on interfaces; swapping a database means touching only `infrastructure/`.
- **interfaces** stay thin (< ~20 lines per handler); all logic lives in use cases.
- **infrastructure** never leaks ORM or SDK types into the inner layers.

---

## 🧪 Testing Strategy

| Layer | Test type | Location |
|---|---|---|
| Domain | Pure unit tests (no mocks) | `src/domain/__tests__/` |
| Application | Integration tests (in-memory repos) | `src/application/__tests__/` |
| Infrastructure | Repository contract tests | `src/infrastructure/__tests__/` |
| Interfaces | Route handler tests (Next.js test utils) | `src/interfaces/__tests__/` |

---

## 📁 Project Structure (full)

```
ag-iters-v3/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/
│   │   │   ├── posts/
│   │   │   │   ├── route.ts           (GET list, POST create)
│   │   │   │   └── [slug]/
│   │   │   │       ├── route.ts       (GET by slug)
│   │   │   │       └── publish/
│   │   │   │           └── route.ts   (POST publish)
│   │   │   └── users/
│   │   │       ├── route.ts           (POST create)
│   │   │       └── [id]/
│   │   │           └── route.ts       (GET by id)
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   └── interfaces/
├── CLAUDE.md                   # Global architecture contract
├── architecture.json           # Machine-readable layer rules
├── next.config.ts
├── tsconfig.json
├── jest.config.ts
├── .eslintrc.json
├── .prettierrc
├── .env.example
└── package.json
```

---

## 🔒 Environment Variables

Copy `.env.example` to `.env.local` and fill in values. Never commit real secrets.

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Public base URL of the app |
| `NEXT_PUBLIC_APP_NAME` | Display name |
| `DATABASE_URL` | Connection string (when adding a real DB) |

---

## 🗺️ Roadmap — Replacing the In-Memory Layer

The in-memory repositories in `src/infrastructure/persistence/` are intentional placeholders. To add a real database:

1. Create a new repository class (e.g. `PrismaPostRepository`) in `infrastructure/persistence/`.
2. Implement the same `IPostRepository` interface from `domain/repositories/`.
3. Update `src/infrastructure/container.ts` to inject the new implementation.
4. No other file needs to change.

---

## 📄 License

MIT
