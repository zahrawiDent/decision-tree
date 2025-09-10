import { createFileRoute, Link } from '@tanstack/solid-router'
import HierarchicalTree from '../components/HierarchicalTree'

export const Route = createFileRoute('/tree')({
  component: TreeRoute,
  validateSearch: (search: Record<string, unknown>) => ({
    specialty: (search.specialty as string) || 'endodontics',
    width: Number(search.width) || 1200,
    height: Number(search.height) || 800,
  }),
})

function TreeRoute() {
  const { specialty, width, height } = Route.useSearch()()

  return (
    <div class="min-h-screen bg-gray-50">
      <div class="container mx-auto px-4 py-8">
        {/* Header with navigation */}
        <div class="mb-6">
          <div class="flex items-center justify-between mb-4">
            <Link
              to="/"
              class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
            >
              ← Back to Dashboard
            </Link>
            <div class="text-sm text-gray-600">
              Specialty: <span class="font-medium text-gray-900">{specialty}</span>
            </div>
          </div>
        </div>

        {/* Tree visualization */}
        <HierarchicalTree
          specialty={specialty}
          width={width}
          height={height}
        />
      </div>
    </div>
  )
}
