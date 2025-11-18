# Inner Work Practice Tracker

瞑想・呼吸法・ワーク・エクササイズなど「内的実践」をログし、継続を支えるプラクティス・トラッカー。

A comprehensive practice tracking application for inner work - meditation, breathwork, movement, and other mindfulness practices. Track your progress, build streaks, and maintain consistency in your personal development journey.

## Features

- **Practice Logging**: Log meditation, breathwork, movement, and other mindfulness sessions
- **Streak Tracking**: Automatic calculation of current and longest streaks per practice
- **Statistics Dashboard**: View detailed insights about your practice journey
- **Time Tracking**: Track duration and total minutes practiced
- **Notes & Reflection**: Add markdown notes to your practice sessions
- **Multiple Practice Types**: Support for meditation, breathwork, movement, and custom practices
- **Clean UI**: Modern, responsive interface with dark mode support

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **Testing**: Jest

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose (for local PostgreSQL)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/inner-work-practice-tracker.git
cd inner-work-practice-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Start the PostgreSQL database:
```bash
docker compose up -d
```

5. Run database migrations:
```bash
npm run prisma:migrate
```

6. Seed the database with demo data:
```bash
npm run prisma:seed
```

7. Start the development server:
```bash
npm run dev
```

8. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
.
├── app/
│   ├── api/                    # API routes
│   │   ├── practices/          # Practice definitions CRUD
│   │   ├── sessions/           # Practice sessions CRUD
│   │   └── stats/              # Statistics and streak calculations
│   ├── dashboard/              # Main dashboard page
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Landing page
├── components/                 # React components
│   ├── StatsCard.tsx           # Statistics display card
│   ├── PracticeCard.tsx        # Practice summary card
│   └── LogSessionForm.tsx      # Session logging form
├── lib/
│   ├── prisma.ts               # Prisma client singleton
│   ├── streak.ts               # Streak calculation logic
│   ├── types.ts                # TypeScript type definitions
│   └── validations.ts          # Zod validation schemas
├── prisma/
│   ├── schema.prisma           # Database schema
│   ├── migrations/             # Database migrations
│   └── seed.ts                 # Demo data seeding script
└── __tests__/                  # Test files
```

## Domain Model

### PracticeDefinition

Defines available practice types:

- `id`: Unique identifier
- `communityId`: Optional community association
- `key`: Unique string key (e.g., "meditation")
- `name`: Display name
- `descriptionMarkdown`: Optional description
- `category`: Practice category (meditation | breath | movement | other)
- `createdAt`, `updatedAt`: Timestamps

### PracticeSession

Records individual practice sessions:

- `id`: Unique identifier
- `memberId`: User/member identifier
- `practiceId`: Reference to PracticeDefinition
- `startAt`: Session start time
- `endAt`: Optional session end time
- `durationMinutes`: Session duration
- `notesMarkdown`: Optional session notes
- `createdAt`, `updatedAt`: Timestamps

## API Endpoints

### Practice Definitions

- `GET /api/practices` - List all practices
  - Query params: `category`, `communityId`
- `POST /api/practices` - Create new practice
- `GET /api/practices/[id]` - Get practice details
- `PATCH /api/practices/[id]` - Update practice
- `DELETE /api/practices/[id]` - Delete practice

### Practice Sessions

- `GET /api/sessions` - List sessions
  - Query params: `memberId`, `practiceId`, `limit`
- `POST /api/sessions` - Log new session
- `GET /api/sessions/[id]` - Get session details
- `PATCH /api/sessions/[id]` - Update session
- `DELETE /api/sessions/[id]` - Delete session

### Statistics

- `GET /api/stats?memberId={id}` - Get member statistics
  - Returns overall streak data and per-practice statistics

## Streak Calculation

The streak algorithm:

1. Groups sessions by day (ignoring time)
2. **Current Streak**: Counts consecutive days from today/yesterday backward
3. **Longest Streak**: Finds the longest consecutive sequence in history
4. Breaks on any missed day
5. Supports multiple sessions per day

Example:
- Sessions: Today, Yesterday, 2 days ago → Current streak: 3 days
- Sessions: Today, 3 days ago → Current streak: 1 day (gap breaks it)

## Development Scripts

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm test                 # Run tests

# Prisma commands
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio (DB viewer)
npm run prisma:seed      # Seed demo data

# Database setup
npm run db:setup         # Start DB, migrate, and seed
```

## Testing

Run the test suite:

```bash
npm test
```

Tests include:
- Streak calculation logic
- Validation schemas
- API endpoint integration (future)

## Future Integrations

### Quest System Integration

The practice tracker can integrate with quest/gamification systems:

- **Daily Quests**: "Complete 20 minutes of meditation"
- **Weekly Challenges**: "Maintain a 7-day streak"
- **Achievement Unlocks**: Milestone-based rewards
- **Progress Tracking**: Quest completion via practice sessions

Implementation approach:
```typescript
// Example: Check if practice session completes a quest
POST /api/sessions
→ Create session
→ Trigger quest progression check
→ Award points/badges if quest completed
```

### Coaching Integration

Support for coaching relationships and accountability:

- **Coach Dashboard**: View client practice patterns
- **Recommendations**: Coaches can suggest practices
- **Progress Reviews**: Weekly/monthly reports
- **Accountability**: Shared streak visibility
- **Custom Practices**: Coaches create custom practice definitions

Implementation approach:
```typescript
// Add coachId to schema
model PracticeSession {
  ...
  assignedByCoachId String?
  coachNotes        String?
}

// Coach API endpoints
GET /api/coach/clients/{memberId}/stats
POST /api/coach/practices/assign
```

### Community Features

- **Shared Practices**: Community practice library
- **Group Challenges**: Collective streak goals
- **Practice Circles**: Group sessions and accountability
- **Leaderboards**: Optional community rankings

## Docker Support

The project includes Docker Compose configuration for PostgreSQL:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: inner_work_tracker
```

Start the database:
```bash
docker compose up -d
```

Stop the database:
```bash
docker compose down
```

## Environment Variables

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inner_work_tracker?schema=public"
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details

---

## 日本語ドキュメント

### 概要

内的ワーク（瞑想、呼吸法、ムーブメント等）の実践を記録し、継続をサポートするトラッカーアプリケーションです。

### 主な機能

- 実践セッションの記録
- ストリーク（連続日数）の自動計算
- 詳細な統計ダッシュボード
- 実践時間の追跡
- マークダウン形式のメモ機能

### セットアップ

1. 依存関係のインストール: `npm install`
2. データベースの起動: `docker compose up -d`
3. マイグレーション実行: `npm run prisma:migrate`
4. デモデータ投入: `npm run prisma:seed`
5. 開発サーバー起動: `npm run dev`

### 今後の拡張

- クエストシステムとの連携
- コーチング機能の統合
- コミュニティ機能の追加
