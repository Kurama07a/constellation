import { useState, useCallback, MouseEvent } from 'react'
import './ResizeHandle.css'

interface ResizeHandleProps {
    nodeId: string
    currentWidth: number
    currentHeight: number
    onResize: (width: number, height: number) => void
}

const ResizeHandle = ({ nodeId, currentWidth, currentHeight, onResize }: ResizeHandleProps) => {
    const [isResizing, setIsResizing] = useState(false)
    const [startPos, setStartPos] = useState({ x: 0, y: 0 })
    const [startSize, setStartSize] = useState({ width: 0, height: 0 })

    const handleMouseDown = useCallback(
        (e: MouseEvent) => {
            e.preventDefault()
            e.stopPropagation()
            setIsResizing(true)
            setStartPos({ x: e.clientX, y: e.clientY })
            setStartSize({ width: currentWidth, height: currentHeight })

            const handleMouseMove = (moveEvent: globalThis.MouseEvent) => {
                const deltaX = moveEvent.clientX - e.clientX
                const deltaY = moveEvent.clientY - e.clientY

                const newWidth = Math.max(400, startSize.width + deltaX)
                const newHeight = Math.max(300, startSize.height + deltaY)

                onResize(newWidth, newHeight)
            }

            const handleMouseUp = () => {
                setIsResizing(false)
                document.removeEventListener('mousemove', handleMouseMove)
                document.removeEventListener('mouseup', handleMouseUp)
                console.log(`📏 [CUSTOM RESIZE] Node ${nodeId} → Final size applied`)
            }

            document.addEventListener('mousemove', handleMouseMove)
            document.addEventListener('mouseup', handleMouseUp)
        },
        [currentWidth, currentHeight, nodeId, onResize, startSize]
    )

    return (
        <div
            className={`resize-handle ${isResizing ? 'resizing' : ''}`}
            onMouseDown={handleMouseDown}
            title="Drag to resize"
        >
            <svg width="12" height="12" viewBox="0 0 12 12">
                <path d="M12 12L12 8L8 12Z" fill="currentColor" opacity="0.5" />
                <path d="M12 12L12 4L4 12Z" fill="currentColor" opacity="0.3" />
            </svg>
        </div>
    )
}

export default ResizeHandle
