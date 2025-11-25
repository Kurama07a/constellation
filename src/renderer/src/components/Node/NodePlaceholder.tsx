import { BrowserNode } from '../../types/node'
import { useGraphStore } from '../../stores/graphStore'
import './NodePlaceholder.css'

interface NodePlaceholderProps {
    node: BrowserNode
}

const NodePlaceholder = ({ node }: NodePlaceholderProps) => {
    const { hydrateNode } = useGraphStore()

    const handleClick = () => {
        hydrateNode(node.id)
    }

    return (
        <div className="node-placeholder" onClick={handleClick}>
            {node.screenshotPath ? (
                <img
                    src={node.screenshotPath}
                    alt="Page preview"
                    className="placeholder-screenshot"
                />
            ) : (
                <div className="placeholder-empty">
                    <div className="placeholder-icon">🌐</div>
                    <div className="placeholder-text">Click to load</div>
                    <div className="placeholder-url">{node.url}</div>
                </div>
            )}
            <div className="placeholder-overlay">
                <div className="spinner"></div>
                <div className="overlay-text">Click to load</div>
            </div>
        </div>
    )
}

export default NodePlaceholder
