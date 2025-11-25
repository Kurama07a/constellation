import { memo } from 'react'
import { EdgeProps, getSmoothStepPath } from 'reactflow'

const CustomEdge = memo(
    ({
        id,
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
        style = {},
        markerEnd
    }: EdgeProps) => {
        const [edgePath] = getSmoothStepPath({
            sourceX,
            sourceY,
            sourcePosition,
            targetX,
            targetY,
            targetPosition,
            borderRadius: 16
        })

        return (
            <g className="custom-edge">
                <path
                    id={id}
                    style={style}
                    className="react-flow__edge-path"
                    d={edgePath}
                    markerEnd={markerEnd}
                />
            </g>
        )
    }
)

CustomEdge.displayName = 'CustomEdge'

export default CustomEdge
