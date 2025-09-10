import { createFileRoute } from '@tanstack/solid-router'
import DashBoard from '../DashBoard/DashBoard'

export const Route = createFileRoute('/')({
  component: Index,
})

function Index() {
  return (
    <DashBoard />
  )
}
