// State for drawing a line segment
class DrawLineSegmentState extends State {
    constructor(context, point1GridX, point1GridY) {
        super(context);
        this.point1GridX = point1GridX;
        this.point1GridY = point1GridY;
        this.point2GridX = null;
        this.point2GridY = null;
        this.hoveringValidPoint = false;
    }

    enter() {
        // Close the popup menu when entering this state
        this.context.popupMenu.hide();
    }

    update() {
        // Check if mouse is near a valid end point (labeled point or intersection)

        // First check for intersection points
        const nearestIntersection = getNearestIntersectionPoint(
            mouseX,
            mouseY,
            this.context.grid.offsetX,
            this.context.grid.offsetY,
            this.context.geometryManager.intersectionPoints
        );

        if (nearestIntersection) {
            // Mouse is near an intersection point
            const isDifferentPoint = !(nearestIntersection.gridX === this.point1GridX &&
                                       nearestIntersection.gridY === this.point1GridY);

            if (isDifferentPoint) {
                this.hoveringValidPoint = true;
                this.point2GridX = nearestIntersection.gridX;
                this.point2GridY = nearestIntersection.gridY;
                return;
            }
        }

        // Check for labeled points on grid
        const nearestGrid = getNearestGridPoint(
            mouseX,
            mouseY,
            this.context.grid.offsetX,
            this.context.grid.offsetY
        );
        const gridCoords = screenToGrid(
            nearestGrid.x,
            nearestGrid.y,
            this.context.grid.offsetX,
            this.context.grid.offsetY
        );

        const isNearGrid = isNearGridPoint(
            mouseX,
            mouseY,
            this.context.grid.offsetX,
            this.context.grid.offsetY
        );

        const hasPoint = this.context.geometryManager.hasPointAt(gridCoords.x, gridCoords.y);

        // Valid only if near grid AND has a labeled point, and not the same as starting point
        this.hoveringValidPoint = isNearGrid && hasPoint &&
            !(gridCoords.x === this.point1GridX && gridCoords.y === this.point1GridY);

        if (this.hoveringValidPoint) {
            this.point2GridX = gridCoords.x;
            this.point2GridY = gridCoords.y;
        } else {
            this.point2GridX = null;
            this.point2GridY = null;
        }
    }

    draw() {
        const point1Screen = gridToScreen(
            this.point1GridX,
            this.point1GridY,
            this.context.grid.offsetX,
            this.context.grid.offsetY
        );

        push();

        // Draw starting point indicator (only if it's not already a labeled point)
        const hasLabeledPoint = this.context.geometryManager.hasPointAt(this.point1GridX, this.point1GridY);
        if (!hasLabeledPoint) {
            // Starting point is an intersection, draw purple indicator
            fill(100, 50, 200, 150);
            noStroke();
            circle(point1Screen.x, point1Screen.y, 12);
        }

        // Draw preview line segment
        if (this.hoveringValidPoint && this.point2GridX !== null) {
            const point2Screen = gridToScreen(
                this.point2GridX,
                this.point2GridY,
                this.context.grid.offsetX,
                this.context.grid.offsetY
            );

            // Draw line segment
            stroke(100, 50, 200, 150);
            strokeWeight(2);
            line(point1Screen.x, point1Screen.y, point2Screen.x, point2Screen.y);

            // Draw end point indicator (only if it's not already a labeled point)
            const hasEndPoint = this.context.geometryManager.hasPointAt(this.point2GridX, this.point2GridY);
            if (!hasEndPoint) {
                // End point is an intersection, draw purple indicator
                fill(100, 50, 200, 150);
                noStroke();
                circle(point2Screen.x, point2Screen.y, 12);
            }

            cursor(HAND);
        } else {
            // Draw line to mouse
            stroke(100, 50, 200, 100);
            strokeWeight(2);
            strokeWeight(1);
            setLineDash([5, 5]);
            line(point1Screen.x, point1Screen.y, mouseX, mouseY);
            setLineDash([]);

            cursor(CROSS);
        }

        pop();
    }

    mousePressed(event) {
        // Handle right click to cancel
        if (event.button === 2) {
            return new IdleState(this.context);
        }
    }

    mouseClicked(event) {
        // Ignore right clicks
        if (event.button === 2) {
            return;
        }

        // Finalize the line segment if hovering valid point
        if (this.hoveringValidPoint && this.point2GridX !== null) {
            const command = new AddLineSegmentCommand(
                this.context.geometryManager,
                this.point1GridX,
                this.point1GridY,
                this.point2GridX,
                this.point2GridY
            );
            this.context.historyManager.executeCommand(command);
            return new IdleState(this.context);
        }
    }
}

// Helper function to set line dash pattern in p5.js
function setLineDash(pattern) {
    drawingContext.setLineDash(pattern);
}
