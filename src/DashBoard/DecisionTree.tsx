import { createMemo, createSignal, For, Show } from "solid-js";
import { decisionNodes } from "../data/decisionNodes";
import type { DecisionNode, QuestionNode, RecommendationNode } from "../data/decisionTreeTypes";
import { dentalSpecialties } from "../data/dentalSepcialities";
import TreatmentRecommendation from "./TreatmentRecommendation";

type DecisionTreeProps = {
  specialtyId: string;
  // onBack: () => void;
};

export default function DecisionTree(props: DecisionTreeProps) {
  const speciality = dentalSpecialties.find(specialty => specialty.id === props.specialtyId)

  if (!speciality) {
    return (
      <div class="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4 font-sans">
        <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl text-center">
          <h1 class="text-3xl font-bold mb-4 text-gray-800">Speciality Not Found</h1>
          <p class="text-xl text-gray-700">The requested dental speciality could not be found.</p>
        </div>
      </div>
    )
  }

  const initialNode = decisionNodes[speciality.rootNodeId]
  if (!initialNode) {
    return (
      <div class="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4 font-sans">
        <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl text-center">
          <h1 class="text-3xl font-bold mb-4 text-gray-800">Decision Tree Not Available</h1>
          <p class="text-xl text-gray-700">The decision tree for this speciality is not yet implemented.</p>
        </div>
      </div>
    )
  }

  const [currentNode, setCurrentNode] = createSignal<DecisionNode>(initialNode)

  // Create computed values for type-safe access
  const questionNode = createMemo(() =>
    currentNode().type === 'question' ? currentNode() as QuestionNode : null
  );

  const recommendationNode = createMemo(() =>
    currentNode().type === 'recommendation' ? currentNode() as RecommendationNode : null
  );

  const navigateToNode = (nodeId: string) => {
    const node = decisionNodes[nodeId]
    if (node) {
      setCurrentNode(node)
    } else {
      console.error(`Node ${nodeId} not found in decision tree`)
    }
  }

  return (
    <div class="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4 font-sans">
      <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl">
        <h1 class="text-3xl font-bold mb-4 text-center text-gray-800">{currentNode().title}</h1>

        <Show when={questionNode()}>
          <>
            <p class="text-xl mb-6 text-center text-gray-700">{questionNode()!.question}</p>
            <div class="grid gap-4 sm:grid-cols-2">
                  <For each={questionNode()!.options}>
                 {(option) => (
                   <button
                     onClick={() => navigateToNode(option.nextNodeId)}
                     class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-transform transform hover:scale-105"
                   >
                     {option.label}
                   </button>
                 )}
               </For>
            </div>
          </>
        </Show>

        <Show when={recommendationNode()}>
          <TreatmentRecommendation
            recommendationNode={recommendationNode()!}
            onStartOver={() => navigateToNode('endo-initial')}
          />
        </Show>
      </div>
    </div>
  );
}
