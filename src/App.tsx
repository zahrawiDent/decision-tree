import { createSignal } from 'solid-js';
import { decisionTree } from './data';;

function App() {
  const [currentNodeId, setCurrentNodeId] = createSignal('root');
  const [history, setHistory] = createSignal<string[]>([]);

  const currentNode = () => decisionTree[currentNodeId()]!;

  const handleOptionClick = (nextId: string) => {
    setHistory([...history(), currentNodeId()]);
    setCurrentNodeId(nextId);
  };

  const handleBack = () => {
    const prevHistory = [...history()];
    const prevId = prevHistory.pop();
    if (prevId) {
      setCurrentNodeId(prevId);
      setHistory(prevHistory);
    }
  };

  const handleRestart = () => {
    setCurrentNodeId('root');
    setHistory([]);
  };

  return (
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div class="max-w-4xl mx-auto">
        <header class="text-center mb-8">
          <h1 class="text-4xl font-bold text-gray-800 mb-2">Dental Decision Tree</h1>
          <p class="text-gray-600">Evidence-based treatment guidance for clinicians</p>
        </header>

        <div class="bg-white rounded-lg shadow-lg p-6 mb-4">
          {(() => {
            const node = currentNode();
            if (node.type === 'question') {
              return (
                <div>
                  <h2 class="text-2xl font-semibold text-gray-800 mb-6">{node.question}</h2>
                  <div class="grid gap-4 md:grid-cols-2">
                    {node.options?.map((option) => (
                      <button
                        onClick={() => handleOptionClick(option.nextId)}
                        class="bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 text-left"
                      >
                        {option.text}
                      </button>
                    ))}
                  </div>
                </div>
              );
            } else {
              const outcome = node.outcome!;
              return (
                <div>
                  <h2 class="text-2xl font-semibold text-green-700 mb-4">{outcome.title}</h2>
                  <p class="text-gray-700 mb-6">{outcome.description}</p>

                  <div class="mb-6">
                    <h3 class="text-lg font-medium text-gray-800 mb-3">Recommended Treatments:</h3>
                    <ul class="list-disc list-inside space-y-2">
                      {outcome.treatments.map((treatment) => (
                        <li class="text-gray-700">{treatment}</li>
                      ))}
                    </ul>
                  </div>

                  {outcome.references && (
                    <div class="mb-6">
                      <h3 class="text-lg font-medium text-gray-800 mb-3">References:</h3>
                      <ul class="list-disc list-inside space-y-1">
                        {outcome.references.map((ref) => (
                          <li class="text-gray-600 text-sm">{ref}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            }
          })()}
        </div>

        <div class="flex justify-between">
          <button
            onClick={handleBack}
            disabled={history().length === 0}
            class="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Back
          </button>
          <button
            onClick={handleRestart}
            class="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Restart
          </button>
        </div>

        <footer class="text-center mt-8 text-gray-500 text-sm">
          <p>Navigate through the decision tree to find evidence-based treatment recommendations</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
