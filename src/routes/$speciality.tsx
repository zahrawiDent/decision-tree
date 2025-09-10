 import { createFileRoute, redirect } from '@tanstack/solid-router'
import DecisionTree from '../DashBoard/DecisionTree'
import { dentalSpecialties } from '../data/dentalSepcialities'

export const Route = createFileRoute('/$speciality')({
  beforeLoad: ({ params }) => {
    const validSpecialityIds = dentalSpecialties.map(s => s.id)
    if (!params.speciality || !validSpecialityIds.includes(params.speciality)) {
      throw redirect({ to: '/' })
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { speciality } = Route.useParams()()
  return (

    <DecisionTree
      specialtyId={speciality}
    />
  )
}

