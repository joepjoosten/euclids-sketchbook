// State for drawing a line segment
class DrawLineSegmentState extends State {
    constructor(context, point1GridX, point1GridY) {
        super(context);
        this.point1GridX = point1GridX;
        this.point1GridY = point1GridY;
        this.point2GridX = null;
        this.point2GridY = null;
        this.hoveringValidPoint = false;
        // Define detection priorities for this state
        // Only detect intersections and grid points (no line segments)
        this.detectionPriorities = [
            DETECTION_TYPES.INTERSECTION,
            DETECTION_TYPES.GRID_POINT
        ];
    }

    enter() {
        // Close the popup menu when entering this state
        this.context.popupMenu.hide();
    }

    update() {
        // Use priority-based detection
        const cursorTarget = detectCursorTarget(
            mouseX,
            mouseY,
            this.context.grid.offsetX,
            this.context.grid.offsetY,
            this.context.geometryManager,
            this.detectionPriorities
        );

        // Check if the detected point is valid (different from starting point)
        if (cursorTarget) {
            // For grid points, only accept if there's a labeled point there
            const isValidTarget = cursorTarget.type === DETECTION_TYPES.INTERSECTION ||
                                 (cursorTarget.type === DETECTION_TYPES.GRID_POINT && cursorTarget.data.hasPoint);

            const isDifferentPoint = !(
                cursorTarget.data.gridX === this.point1GridX &&
                cursorTarget.data.gridY === this.point1GridY
            );

            if (isValidTarget && isDifferentPoint) {
                this.hoveringValidPoint = true;
                this.point2GridX = cursorTarget.data.gridX;
                this.point2GridY = cursorTarget.data.gridY;
            } else {
                this.hoveringValidPoint = false;
                this.point2GridX = null;
                this.point2GridY = null;
            }
        } else {
            this.hoveringValidPoint = false;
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
