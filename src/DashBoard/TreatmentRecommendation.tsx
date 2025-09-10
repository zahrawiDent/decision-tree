import { For, Show } from 'solid-js'
import { FaSolidCheck, FaSolidExclamation, FaSolidInfo, FaSolidList, FaSolidBookOpen, FaSolidArrowLeft } from 'solid-icons/fa'
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card'
import { Button } from '../components/Button'
import { Badge } from '../components/Badge'
import type { RecommendationNode } from '../data/decisionTreeTypes'

interface TreatmentRecommendationProps {
  recommendationNode: RecommendationNode
  onStartOver?: () => void
  onBack?: () => void
}

export default function TreatmentRecommendation(props: TreatmentRecommendationProps) {
  const recommendation = props.recommendationNode.recommendation

  const getEvidenceLevelColor = (level: string) => {
    switch (level.toUpperCase()) {
      case 'A':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'B':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'C':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div class="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card class="shadow-card">
        <CardHeader>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="p-2 bg-primary/10 rounded-lg">
                <FaSolidCheck class="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle class="text-2xl">{props.recommendationNode.title}</CardTitle>
                <p class="text-muted-foreground">Treatment Recommendation</p>
              </div>
            </div>
            <Badge class={`font-semibold ${getEvidenceLevelColor(recommendation.evidenceLevel)}`}>
              Level {recommendation.evidenceLevel} Evidence
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Main Recommendation */}
      <Card class="shadow-card">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <FaSolidInfo class="h-5 w-5 text-primary" />
            Recommended Treatment
          </CardTitle>
        </CardHeader>
        <CardContent class="space-y-4">
          <div>
            <h3 class="text-lg font-semibold text-foreground mb-2">{recommendation.name}</h3>
            <p class="text-muted-foreground leading-relaxed">{recommendation.description}</p>
          </div>
        </CardContent>
      </Card>

      {/* Procedure Steps */}
      <Card class="shadow-card">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <FaSolidList class="h-5 w-5 text-primary" />
            Procedure Steps
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol class="space-y-3">
            <For each={recommendation.procedure}>
              {(step, index) => (
                <li class="flex items-start gap-3">
                  <div class="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                    <span class="text-xs font-semibold text-primary">{index() + 1}</span>
                  </div>
                  <p class="text-foreground leading-relaxed">{step}</p>
                </li>
              )}
            </For>
          </ol>
        </CardContent>
      </Card>

      {/* Contraindications */}
      <Show when={recommendation.contraindications && recommendation.contraindications.length > 0}>
        <Card class="shadow-card border-warning/20">
          <CardHeader>
            <CardTitle class="flex items-center gap-2 text-warning">
              <FaSolidExclamation class="h-5 w-5" />
              Contraindications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul class="space-y-2">
              <For each={recommendation.contraindications}>
                {(contraindication) => (
                  <li class="flex items-start gap-3">
                    <FaSolidExclamation class="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                    <p class="text-foreground">{contraindication}</p>
                  </li>
                )}
              </For>
            </ul>
          </CardContent>
        </Card>
      </Show>

      {/* Alternative Treatments */}
      <Show when={recommendation.alternatives && recommendation.alternatives.length > 0}>
        <Card class="shadow-card">
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <FaSolidBookOpen class="h-5 w-5 text-primary" />
              Alternative Treatments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul class="space-y-2">
              <For each={recommendation.alternatives}>
                {(alternative) => (
                  <li class="flex items-start gap-3">
                    <div class="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <p class="text-foreground">{alternative}</p>
                  </li>
                )}
              </For>
            </ul>
          </CardContent>
        </Card>
      </Show>

      {/* Follow-up */}
      <Show when={recommendation.followUp}>
        <Card class="shadow-card bg-accent/5">
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <FaSolidInfo class="h-5 w-5 text-primary" />
              Follow-up Care
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-foreground leading-relaxed">{recommendation.followUp}</p>
          </CardContent>
        </Card>
      </Show>

      {/* References */}
      <Show when={recommendation.references && recommendation.references.length > 0}>
        <Card class="shadow-card">
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <FaSolidBookOpen class="h-5 w-5 text-primary" />
              References
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul class="space-y-2">
              <For each={recommendation.references}>
                {(reference) => (
                  <li class="flex items-start gap-3">
                    <div class="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <p class="text-sm text-muted-foreground">{reference}</p>
                  </li>
                )}
              </For>
            </ul>
          </CardContent>
        </Card>
      </Show>

      {/* Action Buttons */}
      <Card class="shadow-card">
        <CardContent class="flex gap-4 justify-center pt-6">
          <Show when={props.onBack}>
            <Button variant="outline" onClick={props.onBack} class="flex items-center gap-2">
              <FaSolidArrowLeft class="h-4 w-4" />
              Back
            </Button>
          </Show>
          <Show when={props.onStartOver}>
            <Button onClick={props.onStartOver} class="flex items-center gap-2">
              <FaSolidCheck class="h-4 w-4" />
              Start New Assessment
            </Button>
          </Show>
        </CardContent>
      </Card>
    </div>
  )
}