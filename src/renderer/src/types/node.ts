/**
 * Core data types for the Spatial Graph Browser
 */

export interface BrowserNode {
  id: string // Unique UUID
  position: { x: number; y: number } // Coordinates on canvas
  url: string // Current URL
  title: string // Page Title
  parentId: string | null // Parent node (null for root)
  favicon: string // Icon URL
  scale: number // Zoom level (1.0 = 100%)
  isActive: boolean // Currently focused
  isHydrated: boolean // Is webview loaded or is it a screenshot?
  screenshotPath?: string // Path to cached screenshot
  width: number // Node width
  height: number // Node height
  partition: string // Webview session partition
  createdAt: number // Timestamp
  groupId: string | null // Assigned group (null if ungrouped)
}

export interface GraphEdge {
  id: string
  source: string // Parent node ID
  target: string // Child node ID
  type: 'smoothstep' // Bezier curve type
}

export interface NodeGroup {
  id: string // Unique UUID
  name: string // Group name
  color: string // Background color (hex)
  position: { x: number; y: number } // Top-left corner
  width: number // Group width
  height: number // Group height
  parentGroupId: string | null // For nested groups
  isCollapsed: boolean // Whether group is collapsed
  createdAt: number // Timestamp
}

export interface ViewportBounds {
  x: number
  y: number
  width: number
  height: number
  zoom: number
}

export interface GraphState {
  nodes: BrowserNode[]
  edges: GraphEdge[]
  groups: NodeGroup[]
  activeNodeId: string | null
  viewport: ViewportBounds
}
