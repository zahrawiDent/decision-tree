import { createSignal, createMemo } from 'solid-js';
import { decisionTree } from './data';
import TreeVisualization from './TreeVisualization';
import type { TreeNode } from './types';

function AppOld() {
  // State for progressive questioning
  const [answerPath, setAnswerPath] = createSignal<string[]>([]);
  const [currentNodeId, setCurrentNodeId] = createSignal<string>('root');

  // Build dynamic tree based on answer path
  const treeData = createMemo(() => {
    const path = answerPath();
    if (path.length === 0) {
      return {
        id: 'root',
        name: 'Start',
        type: 'question' as const,
        question: decisionTree['root'].question,
        children: []
      };
    }

    // Build tree from root through the answer path
    const buildPathTree = (nodeId: string, depth: number = 0): TreeNode => {
      const node = decisionTree[nodeId];
      if (!node) return { id: nodeId, name: 'Unknown', type: 'question' };

      const treeNode: TreeNode = {
        id: node.id,
        name: node.type === 'question' ? (node.question || 'Question') : (node.outcome?.title || 'Outcome'),
        type: node.type,
        question: node.question,
        outcome: node.outcome,
      };

      // Add children based on answer path
      if (node.type === 'question' && node.options && depth < path.length) {
        const nextNodeId = path[depth];
        if (nextNodeId) {
          treeNode.children = [buildPathTree(nextNodeId, depth + 1)];
        }
      }

      return treeNode;
    };

    return buildPathTree('root');
  });

  const currentNode = createMemo(() => {
    const nodeId = currentNodeId();
    return decisionTree[nodeId] || decisionTree['root'];
  });

  const handleAnswer = (nextNodeId: string) => {
    const newPath = [...answerPath(), nextNodeId];
    setAnswerPath(newPath);
    setCurrentNodeId(nextNodeId);
  };

  const handleNodeClick = (node: TreeNode) => {
    // Find the path to this node and jump to it
    const findPathToNode = (targetId: string): string[] | null => {
      if (targetId === 'root') return [];

      // Check if target is in current path
      const currentPathIndex = answerPath().indexOf(targetId);
      if (currentPathIndex !== -1) {
        return answerPath().slice(0, currentPathIndex + 1);
      }

      // Build path by traversing from root
      const buildPath = (nodeId: string, path: string[]): string[] | null => {
        if (nodeId === targetId) return path;

        const node = decisionTree[nodeId];
        if (node?.type === 'question' && node.options) {
          for (const option of node.options) {
            const result = buildPath(option.nextId, [...path, option.nextId]);
            if (result) return result;
          }
        }
        return null;
      };

      return buildPath('root', []);
    };

    const pathToNode = findPathToNode(node.id);
    if (pathToNode) {
      setAnswerPath(pathToNode);
      setCurrentNodeId(node.id);
    }
  };

  const handleBack = () => {
    const path = answerPath();
    if (path.length > 0) {
      const newPath = path.slice(0, -1);
      setAnswerPath(newPath);
      setCurrentNodeId(newPath.length > 0 ? newPath[newPath.length - 1] : 'root');
    }
  };

  const handleRestart = () => {
    setAnswerPath([]);
    setCurrentNodeId('root');
  };

  return (
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div class="max-w-7xl mx-auto">
        <header class="text-center mb-8">
          <h1 class="text-4xl font-bold text-gray-800 mb-2">Interactive Dental Decision Tree</h1>
          <p class="text-gray-600">Answer questions progressively to build your treatment path</p>
        </header>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Tree Visualization */}
          <div class="bg-white rounded-lg shadow-lg p-6">
            <h2 class="text-xl font-semibold text-gray-800 mb-4">Your Decision Path</h2>
            <div class="border rounded-lg p-4 bg-gray-50">
              <TreeVisualization
                data={treeData()}
                onNodeClick={handleNodeClick}
                selectedNodeId={currentNodeId()}
              />
            </div>
            <div class="mt-4 flex justify-center space-x-2">
              {answerPath().length > 0 && (
                <button
                  onClick={handleBack}
                  class="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Back
                </button>
              )}
              <button
                onClick={handleRestart}
                class="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Restart
              </button>
            </div>
          </div>

          {/* Current Question/Outcome Display */}
          <div class="bg-white rounded-lg shadow-lg p-6">
            <h2 class="text-xl font-semibold text-gray-800 mb-4">
              {currentNode().type === 'outcome' ? 'Treatment Recommendation' : 'Current Question'}
            </h2>
            {(() => {
              const node = currentNode();
              if (node.type === 'question') {
                return (
                  <div>
                    <div class="flex items-center mb-4">
                      <div class="w-4 h-4 bg-blue-500 rounded-full mr-3"></div>
                      <h3 class="text-lg font-medium text-gray-800">Question</h3>
                    </div>
                    <p class="text-gray-700 mb-6">{node.question}</p>

                    <div class="space-y-3">
                      <h4 class="text-md font-medium text-gray-800 mb-3">Choose your answer:</h4>
                      {node.options?.map((option) => (
                        <button
                          onClick={() => handleAnswer(option.nextId)}
                          class="w-full text-left p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors duration-200"
                        >
                          <span class="text-gray-800 font-medium">{option.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              } else {
                const outcome = node.outcome!;
                return (
                  <div>
                    <div class="flex items-center mb-4">
                      <div class="w-4 h-4 bg-green-500 rounded-full mr-3"></div>
                      <h3 class="text-lg font-medium text-green-700">{outcome.title}</h3>
                    </div>
                    <p class="text-gray-700 mb-6">{outcome.description}</p>

                    <div class="mb-6">
                      <h4 class="text-md font-medium text-gray-800 mb-3">Recommended Treatments:</h4>
                      <ul class="list-disc list-inside space-y-2">
                        {outcome.treatments.map((treatment: string) => (
                          <li class="text-gray-700">{treatment}</li>
                        ))}
                      </ul>
                    </div>

                    {outcome.references && (
                      <div class="mb-6">
                        <h4 class="text-md font-medium text-gray-800 mb-3">References:</h4>
                        <ul class="list-disc list-inside space-y-1">
                          {outcome.references.map((ref: string) => (
                            <li class="text-gray-600 text-sm">{ref}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div class="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p class="text-sm text-green-800">
                        This is your final recommendation. You can go back to change your answers or restart to begin a new case.
                      </p>
                    </div>
                  </div>
                );
              }
            })()}
          </div>
        </div>

        <footer class="text-center mt-8 text-gray-500 text-sm">
          <p>Interactive decision tree for evidence-based dental treatment recommendations</p>
          <div class="mt-2 flex justify-center space-x-6">
            <div class="flex items-center">
              <div class="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
              <span>Questions</span>
            </div>
            <div class="flex items-center">
              <div class="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span>Treatment Outcomes</span>
            </div>
            <div class="flex items-center">
              <div class="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
              <span>Current Position</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
