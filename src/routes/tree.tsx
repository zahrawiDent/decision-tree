import { createFileRoute, Link } from '@tanstack/solid-router'
import { DecisionTreeHierarchical } from '../DecisionTreeHierarchical'
import { dentalSpecialties } from '../data/dentalSepcialities'
import { For } from 'solid-js'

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
    <div class="min-h-screen bg-background">
      <div class="container mx-auto px-4 py-8">
        {/* Header with navigation */}
        <div class="mb-6">
          <div class="flex items-center justify-between mb-4">
            <Link
              to="/"
              class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-md transition-colors"
            >
              ← Back to Dashboard
            </Link>
            <div class="text-sm text-muted-foreground">
              Specialty: <span class="font-medium text-foreground">{specialty}</span>
            </div>
          </div>

          <h1 class="text-3xl font-bold text-foreground mb-2">
            Hierarchical Decision Tree
          </h1>
          <p class="text-muted-foreground mb-4">
            Interactive hierarchical visualization of dental decision trees
          </p>

          {/* Specialty selector */}
          <div class="flex flex-wrap gap-2 mb-4">
            <span class="text-sm font-medium text-muted-foreground mr-2">Select Specialty:</span>
            <For each={dentalSpecialties}>
              {(spec) => (
                <Link
                  to="/tree"
                  search={{
                    specialty: spec.id,
                    width,
                    height
                  }}
                  class={`inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    specialty === spec.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {spec.name}
                </Link>
              )}
            </For>
          </div>
        </div>

        {/* Tree visualization */}
        <div class="bg-card rounded-lg border shadow-sm p-4">
          <DecisionTreeHierarchical
            specialty={specialty}
            width={width}
            height={height}
          />
        </div>

        {/* Instructions */}
        <div class="mt-6 bg-muted/30 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-foreground mb-2">How to use:</h3>
          <ul class="text-sm text-muted-foreground space-y-1">
            <li>• <strong>Zoom:</strong> Use mouse wheel to zoom in/out</li>
            <li>• <strong>Pan:</strong> Click and drag to move around the tree</li>
            <li>• <strong>Nodes:</strong> Green circles = Questions, Blue circles = Treatments</li>
            <li>• <strong>Edges:</strong> Labeled lines show decision paths</li>
          </ul>
        </div>
      </div>
    </div>
  )
}