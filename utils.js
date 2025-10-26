// Common utility functions

// 1cm = 37.795275591 pixels at 96 DPI (standard screen DPI)
const GRID_SIZE = 37.795275591;

// Snap a coordinate to the nearest grid point
function snapToGrid(value, offset) {
    const relativeValue = value - offset;
    const snapped = Math.round(relativeValue / GRID_SIZE) * GRID_SIZE;
    return snapped + offset;
}

// Check if mouse is near a grid point
function isNearGridPoint(mouseX, mouseY, offsetX, offsetY, threshold = 10) {
    const snappedX = snapToGrid(mouseX, offsetX);
    const snappedY = snapToGrid(mouseY, offsetY);
    const distance = dist(mouseX, mouseY, snappedX, snappedY);
    return distance < threshold;
}

// Get the nearest grid point coordinates
function getNearestGridPoint(mouseX, mouseY, offsetX, offsetY) {
    return {
        x: snapToGrid(mouseX, offsetX),
        y: snapToGrid(mouseY, offsetY)
    };
}

// Convert screen coordinates to grid coordinates (in cm units)
function screenToGrid(screenX, screenY, offsetX, offsetY) {
    return {
        x: Math.round((screenX - offsetX) / GRID_SIZE),
        y: -Math.round((screenY - offsetY) / GRID_SIZE)  // Negative because screen Y is inverted
    };
}

// Convert grid coordinates (in cm units) to screen coordinates
function gridToScreen(gridX, gridY, offsetX, offsetY) {
    return {
        x: gridX * GRID_SIZE + offsetX,
        y: -gridY * GRID_SIZE + offsetY  // Negative because screen Y is inverted
    };
}

// Check if mouse is near an intersection point
function getNearestIntersectionPoint(mouseX, mouseY, offsetX, offsetY, intersectionPoints, threshold = 10) {
    let nearestPoint = null;
    let minDistance = threshold;

    for (let intersection of intersectionPoints) {
        const screenPos = gridToScreen(intersection.gridX, intersection.gridY, offsetX, offsetY);
        const distance = dist(mouseX, mouseY, screenPos.x, screenPos.y);
        if (distance < minDistance) {
            minDistance = distance;
            nearestPoint = {
                screenX: screenPos.x,
                screenY: screenPos.y,
                gridX: intersection.gridX,
                gridY: intersection.gridY
            };
        }
    }

    return nearestPoint;
}

// Calculate distance from a point to a line segment
function distanceToLineSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;

    if (lengthSquared === 0) {
        // Line segment is just a point
        return dist(px, py, x1, y1);
    }

    // Calculate projection parameter t
    let t = ((px - x1) * dx + (py - y1) * dy) / lengthSquared;
    t = Math.max(0, Math.min(1, t)); // Clamp to [0, 1]

    // Find closest point on segment
    const closestX = x1 + t * dx;
    const closestY = y1 + t * dy;

    return dist(px, py, closestX, closestY);
}

// Get nearest line segment to mouse cursor
function getNearestLineSegment(mouseX, mouseY, offsetX, offsetY, lineSegments, threshold = 10) {
    let nearestSegment = null;
    let minDistance = threshold;

    for (let segment of lineSegments) {
        const p1 = gridToScreen(segment.point1GridX, segment.point1GridY, offsetX, offsetY);
        const p2 = gridToScreen(segment.point2GridX, segment.point2GridY, offsetX, offsetY);

        const distance = distanceToLineSegment(mouseX, mouseY, p1.x, p1.y, p2.x, p2.y);

        if (distance < minDistance) {
            minDistance = distance;

            // Calculate length in cm (grid units)
            const dx = segment.point2GridX - segment.point1GridX;
            const dy = segment.point2GridY - segment.point1GridY;
            const lengthCm = Math.sqrt(dx * dx + dy * dy);

            nearestSegment = {
                segment: segment,
                lengthCm: lengthCm,
                distance: distance
            };
        }
    }

    return nearestSegment;
}

// Detection types enum-like constants
const DETECTION_TYPES = {
    INTERSECTION: 'intersection',
    GRID_POINT: 'grid_point',
    LINE_SEGMENT: 'line_segment'
};

// Priority-based detection system
// Detects what's under the cursor based on priority order
// Returns the first match found in priority order
function detectCursorTarget(mouseX, mouseY, offsetX, offsetY, geometryManager, detectionPriorities) {
    for (let detectionType of detectionPriorities) {
        switch (detectionType) {
            case DETECTION_TYPES.INTERSECTION: {
                const nearestIntersection = getNearestIntersectionPoint(
                    mouseX, mouseY, offsetX, offsetY,
                    geometryManager.intersectionPoints
                );
                if (nearestIntersection) {
                    return {
                        type: DETECTION_TYPES.INTERSECTION,
                        data: nearestIntersection
                    };
                }
                break;
            }

            case DETECTION_TYPES.GRID_POINT: {
                const isNear = isNearGridPoint(mouseX, mouseY, offsetX, offsetY);
                if (isNear) {
                    const gridPoint = getNearestGridPoint(mouseX, mouseY, offsetX, offsetY);
                    const gridCoords = screenToGrid(gridPoint.x, gridPoint.y, offsetX, offsetY);
                    const hasPoint = geometryManager.hasPointAt(gridCoords.x, gridCoords.y);

                    return {
                        type: DETECTION_TYPES.GRID_POINT,
                        data: {
                            screenX: gridPoint.x,
                            screenY: gridPoint.y,
                            gridX: gridCoords.x,
                            gridY: gridCoords.y,
                            hasPoint: hasPoint
                        }
                    };
                }
                break;
            }

            case DETECTION_TYPES.LINE_SEGMENT: {
                const nearestSegment = getNearestLineSegment(
                    mouseX, mouseY, offsetX, offsetY,
                    geometryManager.lineSegments
                );
                if (nearestSegment) {
                    return {
                        type: DETECTION_TYPES.LINE_SEGMENT,
                        data: nearestSegment
                    };
                }
                break;
            }
        }
    }

    return null;
}
