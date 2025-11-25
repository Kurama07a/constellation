import { memo, useCallback } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { BrowserNode as BrowserNodeType } from '../../types/node'
import { useGraphStore } from '../../stores/graphStore'
import NodeHeader from './NodeHeader'
import WebviewContainer from './WebviewContainer'
import NodePlaceholder from './NodePlaceholder'
import ResizeHandle from './ResizeHandle'
import './BrowserNode.css'

interface BrowserNodeProps extends NodeProps {
    data: BrowserNodeType
}

const BrowserNode = memo(({ data, selected }: BrowserNodeProps) => {
    const { isActive, isHydrated, width, height } = data
    const { updateNode } = useGraphStore()

    const nodeClassName = `browser-node ${isActive ? 'node-focused' : 'node-dimmed'} ${selected ? 'selected' : ''
        }`

    const handleResize = useCallback(
        (newWidth: number, newHeight: number) => {
            updateNode(data.id, { width: newWidth, height: newHeight })
        },
        [data.id, updateNode]
    )

    return (
        <div className={nodeClassName} style={{ width: `${width}px`, height: `${height}px` }}>
            {/* Connection handles */}
            <Handle
                type="target"
                position={Position.Top}
                style={{ background: '#64748B', border: '2px solid #334155' }}
            />
            <Handle
                type="source"
                position={Position.Bottom}
                style={{ background: '#64748B', border: '2px solid #334155' }}
            />

            {/* Header */}
            <NodeHeader node={data} />

            {/* Content */}
            <div className="node-content">
                {isHydrated ? <WebviewContainer node={data} /> : <NodePlaceholder node={data} />}
            </div>

            {/* Resize Handle */}
            <ResizeHandle
                nodeId={data.id}
                currentWidth={width}
                currentHeight={height}
                onResize={handleResize}
            />
        </div>
    )
})

BrowserNode.displayName = 'BrowserNode'

export default BrowserNode
