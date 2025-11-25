import { useState } from 'react'
import { BrowserNode } from '../../types/node'
import { useGraphStore } from '../../stores/graphStore'
import './NodeHeader.css'

interface NodeHeaderProps {
    node: BrowserNode
}

const NodeHeader = ({ node }: NodeHeaderProps) => {
    const { removeNode, setActiveNode, updateNode, getNodeById } = useGraphStore()
    const [urlInput, setUrlInput] = useState(node.url)

    const handleFocus = () => {
        setActiveNode(node.id)
    }

    const handleClose = (e: React.MouseEvent) => {
        e.stopPropagation()
        removeNode(node.id)
    }

    const handleBack = (e: React.MouseEvent) => {
        e.stopPropagation()
        if (node.parentId) {
            const parent = getNodeById(node.parentId)
            if (parent) {
                setActiveNode(node.parentId)
            }
        }
    }

    const handleReload = (e: React.MouseEvent) => {
        e.stopPropagation()
        // Force re-render by toggling hydration
        updateNode(node.id, { isHydrated: false })
        setTimeout(() => {
            updateNode(node.id, { isHydrated: true })
        }, 100)
    }

    const handleUrlSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (urlInput && urlInput !== node.url) {
            updateNode(node.id, { url: urlInput })
        }
    }

    // Size presets
    const handleSizePreset = (e: React.MouseEvent, width: number, height: number) => {
        e.stopPropagation()
        updateNode(node.id, { width, height })
        console.log(`📏 [RESIZE] Node ${node.id} → ${width}x${height}`)
    }

    return (
        <div className="node-header" onClick={handleFocus}>
            <div className="header-top">
                {/* Favicon */}
                {node.favicon ? (
                    <img src={node.favicon} alt="" className="favicon" />
                ) : (
                    <div className="favicon-placeholder">🌐</div>
                )}

                {/* Title */}
                <div className="title truncate">{node.title || 'Untitled'}</div>

                {/* Actions */}
                <div className="header-actions">
                    {/* Size presets */}
                    <button
                        className="header-btn size-btn"
                        onClick={(e) => handleSizePreset(e, 600, 450)}
                        title="Small (600x450)"
                    >
                        S
                    </button>
                    <button
                        className="header-btn size-btn"
                        onClick={(e) => handleSizePreset(e, 800, 600)}
                        title="Medium (800x600)"
                    >
                        M
                    </button>
                    <button
                        className="header-btn size-btn"
                        onClick={(e) => handleSizePreset(e, 1000, 750)}
                        title="Large (1000x750)"
                    >
                        L
                    </button>
                    <button
                        className="header-btn size-btn"
                        onClick={(e) => handleSizePreset(e, 1200, 900)}
                        title="Extra Large (1200x900)"
                    >
                        XL
                    </button>

                    <div className="divider"></div>

                    {node.parentId && (
                        <button className="header-btn" onClick={handleBack} title="Back to parent">
                            ←
                        </button>
                    )}
                    <button className="header-btn" onClick={handleReload} title="Reload">
                        ↻
                    </button>
                    <button className="header-btn close-btn" onClick={handleClose} title="Close">
                        ×
                    </button>
                </div>
            </div>

            {/* URL Bar (shown only when active) */}
            {node.isActive && (
                <form className="url-bar" onSubmit={handleUrlSubmit}>
                    <input
                        type="text"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="Enter URL..."
                        className="url-input"
                        onClick={(e) => e.stopPropagation()}
                    />
                </form>
            )}
        </div>
    )
}

export default NodeHeader
