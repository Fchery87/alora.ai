# AGENTS.md

## Build Commands
- `pnpm dev` - Start development server
- `pnpm build` - Build for production  
- `pnpm build:prod` - Production build with optimizations
- `pnpm lint` - Run ESLint
- `pnpm preview` - Preview production build

## Code Style Guidelines
- **Framework**: React 18 with TypeScript, Vite build system
- **Imports**: Use `@/*` path aliases for src imports (e.g., `@/types/audio`)
- **Components**: Functional components with React.FC, explicit interfaces for props
- **Types**: All interfaces in `src/types/`, export types for reuse
- **Styling**: Tailwind CSS with shadcn/ui components
- **Icons**: Lucide React icons
- **Error Handling**: Zod validation, error boundaries, loading states
- **Naming**: PascalCase for components, camelCase for functions/variables
- **File Structure**: Group by feature (components/, hooks/, types/, lib/)