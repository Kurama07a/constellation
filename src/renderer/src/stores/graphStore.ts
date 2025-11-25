import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import type { BrowserNode, GraphEdge, NodeGroup, GraphState, ViewportBounds } from '../types/node'

interface GraphStore extends GraphState {
  // Node actions
  addNode: (node: Partial<BrowserNode>) => string
  removeNode: (id: string) => void
  updateNode: (id: string, updates: Partial<BrowserNode>) => void
  setActiveNode: (id: string | null) => void
  hydrateNode: (id: string) => void
  dehydrateNode: (id: string, screenshotPath?: string) => void

  // Edge actions
  addEdge: (edge: Omit<GraphEdge, 'id'>) => void
  removeEdge: (id: string) => void

  // Group actions
  addGroup: (group: Partial<NodeGroup>) => string
  removeGroup: (id: string) => void
  updateGroup: (id: string, updates: Partial<NodeGroup>) => void
  assignNodesToGroup: (nodeIds: string[], groupId: string | null) => void
  toggleGroupCollapse: (id: string) => void

  // Viewport actions
  setViewport: (viewport: ViewportBounds) => void

  // Spawn node (creates node + edge)
  spawnNode: (url: string, parentId: string | null) => string

  // Utility
  getNodeById: (id: string) => BrowserNode | undefined
  getNodesByGroup: (groupId: string | null) => BrowserNode[]
  getChildNodes: (parentId: string) => BrowserNode[]
}

const DEFAULT_NODE_WIDTH = 800
const DEFAULT_NODE_HEIGHT = 600

export const useGraphStore = create<GraphStore>((set, get) => ({
  nodes: [],
  edges: [],
  groups: [],
  activeNodeId: null,
  viewport: { x: 0, y: 0, width: 1920, height: 1080, zoom: 1 },

  // Node actions
  addNode: (nodeData) => {
    const id = uuidv4()
    const node: BrowserNode = {
      id,
      position: nodeData.position || { x: 0, y: 0 },
      url: nodeData.url || 'https://www.google.com',
      title: nodeData.title || 'New Tab',
      parentId: nodeData.parentId ?? null,
      favicon: nodeData.favicon || '',
      scale: nodeData.scale || 1.0,
      isActive: nodeData.isActive ?? false,
      isHydrated: nodeData.isHydrated ?? true,
      screenshotPath: nodeData.screenshotPath,
      width: nodeData.width || DEFAULT_NODE_WIDTH,
      height: nodeData.height || DEFAULT_NODE_HEIGHT,
      partition: nodeData.partition || 'persist:main',
      createdAt: Date.now(),
      groupId: nodeData.groupId ?? null
    }

    console.log('📝 [NODE CREATED]', {
      id,
      url: node.url,
      parentId: node.parentId,
      position: node.position,
      dimensions: `${node.width}x${node.height}`,
      timestamp: new Date(node.createdAt).toISOString()
    })

    set((state) => ({
      nodes: [...state.nodes, node]
    }))

    return id
  },

  removeNode: (id) => {
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== id),
      edges: state.edges.filter((e) => e.source !== id && e.target !== id),
      activeNodeId: state.activeNodeId === id ? null : state.activeNodeId
    }))
  },

  updateNode: (id, updates) => {
    set((state) => ({
      nodes: state.nodes.map((n) => (n.id === id ? { ...n, ...updates } : n))
    }))
  },

  setActiveNode: (id) => {
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, isActive: n.id === id })),
      activeNodeId: id
    }))
  },

  hydrateNode: (id) => {
    set((state) => ({
      nodes: state.nodes.map((n) => (n.id === id ? { ...n, isHydrated: true } : n))
    }))
  },

  dehydrateNode: (id, screenshotPath) => {
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, isHydrated: false, screenshotPath } : n
      )
    }))
  },

  // Edge actions
  addEdge: (edgeData) => {
    const id = uuidv4()
    const edge: GraphEdge = {
      id,
      ...edgeData
    }

    set((state) => ({
      edges: [...state.edges, edge]
    }))
  },

  removeEdge: (id) => {
    set((state) => ({
      edges: state.edges.filter((e) => e.id !== id)
    }))
  },

  // Group actions
  addGroup: (groupData) => {
    const id = uuidv4()
    const group: NodeGroup = {
      id,
      name: groupData.name || 'New Group',
      color: groupData.color || '#3F3F46',
      position: groupData.position || { x: 0, y: 0 },
      width: groupData.width || 800,
      height: groupData.height || 600,
      parentGroupId: groupData.parentGroupId ?? null,
      isCollapsed: groupData.isCollapsed ?? false,
      createdAt: Date.now()
    }

    set((state) => ({
      groups: [...state.groups, group]
    }))

    return id
  },

  removeGroup: (id) => {
    set((state) => ({
      groups: state.groups.filter((g) => g.id !== id),
      nodes: state.nodes.map((n) => (n.groupId === id ? { ...n, groupId: null } : n))
    }))
  },

  updateGroup: (id, updates) => {
    set((state) => ({
      groups: state.groups.map((g) => (g.id === id ? { ...g, ...updates } : g))
    }))
  },

  assignNodesToGroup: (nodeIds, groupId) => {
    set((state) => ({
      nodes: state.nodes.map((n) => (nodeIds.includes(n.id) ? { ...n, groupId } : n))
    }))
  },

  toggleGroupCollapse: (id) => {
    set((state) => ({
      groups: state.groups.map((g) => (g.id === id ? { ...g, isCollapsed: !g.isCollapsed } : g))
    }))
  },

  // Viewport actions
  setViewport: (viewport) => {
    set({ viewport })
  },

  // Spawn node
  spawnNode: (url, parentId) => {
    const parent = parentId ? get().getNodeById(parentId) : null
    
    const GAP_X = 150
    const GAP_Y = 50
    const newWidth = DEFAULT_NODE_WIDTH
    const newHeight = DEFAULT_NODE_HEIGHT

    let x = 100
    let y = 100

    if (parent) {
      x = parent.position.x + parent.width + GAP_X
      y = parent.position.y
    }

    // Smart positioning: Find first vertical slot that doesn't overlap
    let hasOverlap = true
    let attempts = 0
    const maxAttempts = 100 // Prevent infinite loops

    while (hasOverlap && attempts < maxAttempts) {
      hasOverlap = get().nodes.some((n) => {
        // Simple AABB collision detection with buffer
        const buffer = 20
        return (
          x < n.position.x + n.width + buffer &&
          x + newWidth + buffer > n.position.x &&
          y < n.position.y + n.height + buffer &&
          y + newHeight + buffer > n.position.y
        )
      })

      if (hasOverlap) {
        y += GAP_Y
        attempts++
      }
    }
    
    // If we ran out of attempts, just place it far down to be safe
    if (attempts >= maxAttempts) {
        y += newHeight
    }

    const position = { x, y }

    console.log('🚀 [SPAWN NODE]', {
      url,
      parentId,
      parentNode: parent ? `${parent.title} (${parent.url})` : 'ROOT',
      position,
      attempts,
      stackTrace: new Error().stack?.split('\n').slice(2, 5).join('\n')
    })

    const nodeId = get().addNode({
      url,
      parentId,
      position,
      isActive: true,
      title: 'Loading...'
    })

    // Set as active
    get().setActiveNode(nodeId)

    // Create edge if has parent
    if (parentId) {
      get().addEdge({
        source: parentId,
        target: nodeId,
        type: 'smoothstep'
      })
    }

    console.log('✅ [SPAWN COMPLETE]', { nodeId, url })

    return nodeId
  },

  // Utility
  getNodeById: (id) => {
    return get().nodes.find((n) => n.id === id)
  },

  getNodesByGroup: (groupId) => {
    return get().nodes.filter((n) => n.groupId === groupId)
  },

  getChildNodes: (parentId) => {
    return get().nodes.filter((n) => n.parentId === parentId)
  }
}))
