# PathFinder

AI-powered business discovery platform that helps users find and launch a business based on their skills and interests.

## Features

### Core Flow
1. **Assessment Phase** - Multi-step questionnaire covering:
   - Hobbies and passions
   - Professional and personal skills
   - Weekly time commitment
   - Budget range
   - Risk tolerance
   - Work style preferences

2. **AI Generation Phase** - Personalized business plan including:
   - Business idea recommendation
   - Executive summary
   - Target market analysis
   - Revenue model suggestions
   - Startup costs estimate
   - 90-day launch roadmap

3. **Dashboard Phase** - Track your progress with:
   - Full business plan view
   - Step-by-step task checklist
   - Visual progress bar

### Additional Features
- **Milestone Reminders** - Notifications for upcoming task deadlines
- **Resource Library** - Curated resources for each task
- **Expense Tracker** - Track actual spending vs estimates
- **Pivot Option** - Generate alternative business ideas
- **AI Mentor Chat** - Get answers to your business questions
- **Competitor Snapshot** - Analysis of similar businesses
- **Export Function** - Download your plan as HTML/PDF

## Tech Stack
- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js
- **Database**: JSON file storage (easily swappable)
- **Icons**: Lucide React

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── api/           # API routes
│   ├── assessment/    # Assessment page
│   ├── auth/          # Authentication pages
│   ├── chat/          # AI mentor chat
│   ├── dashboard/     # Main dashboard
│   └── expenses/      # Expense tracker
├── components/        # React components
├── lib/              # Utilities (db, auth, ai)
└── types/            # TypeScript types
```

## License

MIT
