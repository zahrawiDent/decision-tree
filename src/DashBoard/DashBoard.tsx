import { FaSolidArrowTrendUp, FaSolidBookOpen, FaSolidStethoscope, FaSolidUsers, FaSolidSitemap } from 'solid-icons/fa'
import { Badge } from '../components/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card'
import { dentalSpecialties, type DentalSpecialty } from '../data/dentalSepcialities'
import { SpecialtyCard } from './SpecialityCard'
import { createEffect, createSignal, For, Show } from 'solid-js'
import { Link } from '@tanstack/solid-router'
import DecisionTree from './DecisionTree'

export default function DashBoard() {
  const [selectedSpecialty, setSelectedSpecialty] = createSignal<DentalSpecialty | null>(null);
  createEffect(() => {
    console.log(selectedSpecialty())
  })
  return (
    <>
      <Show when={selectedSpecialty()}>

        <div class="min-h-screen bg-gradient-surface">
          <div class="container mx-auto px-4 py-8">
            <DecisionTree
              specialtyId={selectedSpecialty()!.id}
            // onBack={() => setSelectedSpecialty(null)}
            />
          </div>
        </div>
      </Show>

      <Show when={!selectedSpecialty()}>
        <div class="min-h-screen bg-gradient-surface">
          {/* Header */}
          <header class="bg-card shadow-card border-b">
            <div class="container mx-auto px-4 py-6">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                  <div class="p-3 bg-primary/10 rounded-xl">
                    <FaSolidStethoscope class="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h1 class="text-3xl font-bold text-foreground">
                      Dental Decision Tree
                    </h1>
                    <p class="text-muted-foreground">
                      Evidence-based clinical decision support for dental professionals
                    </p>
                  </div>
                </div>

                 <div class="flex items-center gap-4">
                   <Link
                     to="/tree"
                     search={{ specialty: 'endodontics', width: 1200, height: 800 }}
                     class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary rounded-lg transition-colors border border-primary/20"
                   >
                     <FaSolidSitemap class="h-4 w-4" />
                     Hierarchical Tree
                   </Link>
                   <Badge variant="outline" class="text-sm">
                     v1.0 Beta
                   </Badge>
                 </div>
              </div>
            </div>
          </header>

          <div class="container mx-auto px-4 py-8">
            {/* Statistics Cards */}
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <Card class="shadow-card">
                <CardContent class="p-4">
                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-primary/10 rounded-lg">
                      <FaSolidBookOpen class="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p class="text-2xl font-bold text-foreground">8</p>
                      <p class="text-sm text-muted-foreground">Specialties</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card class="shadow-card">
                <CardContent class="p-4">
                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-accent/10 rounded-lg">
                      <FaSolidArrowTrendUp class="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p class="text-2xl font-bold text-foreground">150+</p>
                      <p class="text-sm text-muted-foreground">Decision Nodes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card class="shadow-card">
                <CardContent class="p-4">
                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-warning/10 rounded-lg">
                      <FaSolidUsers class="h-5 w-5 text-warning" />
                    </div>
                    <div>
                      <p class="text-2xl font-bold text-foreground">A-C</p>
                      <p class="text-sm text-muted-foreground">Evidence Levels</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card class="shadow-card">
                <CardContent class="p-4">
                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-primary/10 rounded-lg">
                      <FaSolidStethoscope class="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p class="text-2xl font-bold text-foreground">100%</p>
                      <p class="text-sm text-muted-foreground">Evidence-Based</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Welcome Section */}
            <Card class="mb-8 shadow-elevated bg-gradient-primary text-primary-foreground">
              <CardHeader>
                <CardTitle class="text-2xl">Welcome to the Dental Decision Tree</CardTitle>
                <div class="text-primary-foreground/80">
                  Select a dental specialty below to begin your evidence-based clinical assessment.
                  Each decision tree guides you through systematic evaluation leading to recommended treatments.
                </div>
              </CardHeader>
              <CardContent>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-primary-foreground/10 rounded-lg">
                      <FaSolidBookOpen class="h-5 w-5" />
                    </div>
                    <div>
                      <p class="font-medium">Evidence-Based</p>
                      <p class="text-sm text-primary-foreground/80">Grade A-C evidence levels</p>
                    </div>
                  </div>

                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-primary-foreground/10 rounded-lg">
                      <FaSolidArrowTrendUp class="h-5 w-5" />
                    </div>
                    <div>
                      <p class="font-medium">Systematic Approach</p>
                      <p class="text-sm text-primary-foreground/80">Structured decision pathways</p>
                    </div>
                  </div>

                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-primary-foreground/10 rounded-lg">
                      <FaSolidUsers class="h-5 w-5" />
                    </div>
                    <div>
                      <p class="font-medium">Clinical Support</p>
                      <p class="text-sm text-primary-foreground/80">Professional decision aid</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Specialty Selection */}
            <div class="space-y-6">
              <div class="text-center">
                <h2 class="text-2xl font-bold text-foreground mb-2">
                  Select a Dental Specialty
                </h2>
                <p class="text-muted-foreground max-w-2xl mx-auto">
                  Choose from the dental specialties below to access evidence-based decision trees
                  that will guide you through systematic patient assessment and treatment planning.
                </p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <For each={dentalSpecialties}>
                  {(specialty) => (
                    <SpecialtyCard
                      specialtyId={specialty.id}
                    />
                  )
                  }
                </For>
              </div>
            </div>

            {/* Footer Information */}
            <Card class="mt-12 shadow-card">
              <CardContent class="p-6">
                <div class="text-center space-y-2">
                  <h3 class="font-semibold text-foreground">Clinical Decision Support</h3>
                  <p class="text-sm text-muted-foreground max-w-3xl mx-auto">
                    This tool provides evidence-based guidance for dental treatment decisions.
                    Always consider individual patient factors, contraindications, and your clinical judgment.
                    Evidence levels are based on current literature and professional guidelines.
                  </p>
                  <div class="flex justify-center gap-4 mt-4">
                    <Badge variant="outline" class="bg-accent/10">
                      Level A: High-quality RCT evidence
                    </Badge>
                    <Badge variant="outline" class="bg-warning/10">
                      Level B: Moderate-quality evidence
                    </Badge>
                    <Badge variant="outline" class="bg-secondary">
                      Level C: Expert opinion/case series
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Show>
    </>

  )
}
