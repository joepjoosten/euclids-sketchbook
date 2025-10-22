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
