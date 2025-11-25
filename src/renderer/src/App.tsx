import { useCallback, useEffect } from 'react'
import ReactFlow, {
    Background,
    BackgroundVariant,
    Controls,
    MiniMap,
    useReactFlow,
    OnNodesChange,
    OnEdgesChange,
    OnConnect,
    Node,
    Edge,
    ReactFlowProvider
} from 'reactflow'
import { useGraphStore } from './stores/graphStore'
import BrowserNode from './components/Node/BrowserNode'
import CustomEdge from './components/Edge/CustomEdge'
import './styles/index.css'

// Register custom node and edge types
const nodeTypes = {
    browserNode: BrowserNode
}

const edgeTypes = {
    default: CustomEdge
}

function App() {
    const {
        nodes: storeNodes,
        edges: storeEdges,
        activeNodeId,
        updateNode,
        setActiveNode,
        spawnNode
    } = useGraphStore()

    const { fitView } = useReactFlow()

    // Convert store nodes to React Flow format
    const reactFlowNodes: Node[] = storeNodes.map((node) => ({
        id: node.id,
        type: 'browserNode',
        position: node.position,
        data: node,
        draggable: true,
        selectable: true
    }))

    // Convert store edges to React Flow format
    const reactFlowEdges: Edge[] = storeEdges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
        animated: false,
        className: activeNodeId === edge.source || activeNodeId === edge.target ? 'active' : ''
    }))

    // Handle node changes (position, selection, etc.)
    const onNodesChange: OnNodesChange = useCallback(
        (changes) => {
            changes.forEach((change) => {
                if (change.type === 'position' && change.position) {
                    updateNode(change.id, { position: change.position })
                }
            })
        },
        [updateNode]
    )

    // Handle edge changes
    const onEdgesChange: OnEdgesChange = useCallback((changes) => {
        // Currently we don't need to handle edge changes as they're managed by the store
    }, [])

    // Handle new connections (not used in our case, as edges are created automatically)
    const onConnect: OnConnect = useCallback((connection) => {
        // Not used - edges are created via spawnNode
    }, [])

    // Initialize with a root node if no nodes exist
    useEffect(() => {
        if (storeNodes.length === 0) {
            const rootId = spawnNode('https://www.google.com', null)
            setTimeout(() => fitView({ padding: 0.2, duration: 400 }), 100)
        }
    }, [])

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ReactFlow
                nodes={reactFlowNodes}
                edges={reactFlowEdges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                minZoom={0.1}
                maxZoom={2}
                defaultEdgeOptions={{
                    type: 'smoothstep'
                }}
            >
                <Background color="#334155" gap={20} size={1} variant={BackgroundVariant.Dots} />
                <Controls showInteractive={false} />
                <MiniMap
                    nodeColor={(node) => {
                        const nodeData = storeNodes.find((n) => n.id === node.id)
                        return nodeData?.isActive ? '#FAF9F0' : '#64748B'
                    }}
                    position="bottom-right"
                    style={{
                        width: 200,
                        height: 150
                    }}
                />
            </ReactFlow>
        </div>
    )
}

// Wrap App with ReactFlowProvider
export default function AppWithProvider() {
    return (
        <ReactFlowProvider>
            <App />
        </ReactFlowProvider>
    )
}
