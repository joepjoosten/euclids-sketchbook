// Idle state - default state for navigation and grid interaction
class IdleState extends State {
    constructor(context) {
        super(context);
        // Define detection priorities for this state
        // Order matters: first match wins
        this.detectionPriorities = [
            DETECTION_TYPES.INTERSECTION,
            DETECTION_TYPES.GRID_POINT,
            DETECTION_TYPES.LINE_SEGMENT
        ];
    }

    update() {
        // Use priority-based detection
        this.context.cursorTarget = detectCursorTarget(
            mouseX,
            mouseY,
            this.context.grid.offsetX,
            this.context.grid.offsetY,
            this.context.geometryManager,
            this.detectionPriorities
        );

        // Keep legacy properties for backward compatibility (used by popup menu)
        if (this.context.cursorTarget) {
            if (this.context.cursorTarget.type === DETECTION_TYPES.INTERSECTION) {
                this.context.nearestIntersection = this.context.cursorTarget.data;
                this.context.isNearGrid = false;
            } else if (this.context.cursorTarget.type === DETECTION_TYPES.GRID_POINT) {
                this.context.nearestIntersection = null;
                this.context.isNearGrid = true;
            } else {
                this.context.nearestIntersection = null;
                this.context.isNearGrid = false;
            }
        } else {
            this.context.nearestIntersection = null;
            this.context.isNearGrid = false;
        }
    }

    draw() {
        // Handle popup menu visibility
        if (this.context.popupMenu.isVisible) {
            // Show hover indicator for the target point even when menu is visible
            const targetPos = this.context.popupMenu.getTargetPosition();
            push();
            fill(0, 150, 255, 100);
            noStroke();
            circle(targetPos.x, targetPos.y, 12);
            pop();
            cursor(ARROW);
            return;
        }

        // Don't show hover effects while dragging
        if (this.context.grid.isDragging) {
            cursor(MOVE);
            return;
        }

        // Draw hover effects based on priority (highest priority wins)
        if (!this.context.cursorTarget) {
            cursor(ARROW);
            return;
        }

        switch (this.context.cursorTarget.type) {
            case DETECTION_TYPES.INTERSECTION:
                push();
                // Draw intersection point at full size like a labeled point
                fill(100);
                noStroke();
                circle(this.context.cursorTarget.data.screenX, this.context.cursorTarget.data.screenY, 8);

                // Draw orange highlight around it
                fill(255, 150, 0, 100);
                noStroke();
                circle(this.context.cursorTarget.data.screenX, this.context.cursorTarget.data.screenY, 12);
                pop();
                cursor(HAND);
                break;

            case DETECTION_TYPES.GRID_POINT:
                // Show hover indicator for all grid points (empty or with labeled point)
                push();
                fill(0, 150, 255, 100);
                noStroke();
                circle(this.context.cursorTarget.data.screenX, this.context.cursorTarget.data.screenY, 12);
                pop();
                cursor(HAND);
                break;

            case DETECTION_TYPES.LINE_SEGMENT:
                // Display line segment length
                const lengthText = this.context.cursorTarget.data.lengthCm.toFixed(2) + " cm";

                push();
                // Position text bottom-right of cursor
                const offsetX = 10;
                const offsetY = 20;

                // Measure text dimensions for background
                textSize(14);
                const textW = textWidth(lengthText);
                const textHeight = 18;

                // Draw background
                fill(255, 255, 255, 230);
                stroke(100, 50, 200);
                strokeWeight(1);
                rect(mouseX + offsetX, mouseY + offsetY, textW + 8, textHeight, 4);

                // Draw text
                fill(100, 50, 200);
                noStroke();
                textAlign(LEFT, TOP);
                text(lengthText, mouseX + offsetX + 4, mouseY + offsetY + 2);
                pop();
                cursor(ARROW);
                break;

            default:
                cursor(ARROW);
        }
    }

    mousePressed(event) {
        // Handle right click
        if (event.button === 2) {
            return;
        }

        // Check if clicking on UI buttons
        if (this.context.uiManager.isHoveringAnyButton()) {
            return;
        }

        // Check if clicking on popup menu
        if (this.context.popupMenu.isVisible) {
            if (!this.context.popupMenu.isHovering()) {
                this.context.popupMenu.hide();
            }
            return;
        }

        // Calculate if there are enough points/intersections to draw a line segment (need at least 2)
        const totalAvailablePoints = this.context.geometryManager.points.length +
                                     this.context.geometryManager.intersectionPoints.length;
        const canDrawSegment = totalAvailablePoints >= 2;

        // Check if clicking on an intersection point
        if (this.context.nearestIntersection) {
            this.context.popupMenu.show(
                this.context.nearestIntersection.screenX,
                this.context.nearestIntersection.screenY,
                this.context.nearestIntersection.gridX,
                this.context.nearestIntersection.gridY,
                true, // isIntersection flag
                false, // hasPoint
                canDrawSegment
            );
            return;
        }

        // Check if clicking on a grid point
        if (this.context.isNearGrid) {
            const gridPoint = getNearestGridPoint(mouseX, mouseY, this.context.grid.offsetX, this.context.grid.offsetY);
            const gridCoords = screenToGrid(gridPoint.x, gridPoint.y, this.context.grid.offsetX, this.context.grid.offsetY);

            // Check if there's already a labeled point at this location
            const hasPoint = this.context.geometryManager.hasPointAt(gridCoords.x, gridCoords.y);

            this.context.popupMenu.show(gridPoint.x, gridPoint.y, gridCoords.x, gridCoords.y, false, hasPoint, canDrawSegment);
            return;
        }

        // Otherwise start dragging
        this.context.grid.startDrag();
    }

    mouseReleased(event) {
        this.context.grid.endDrag();
    }

    mouseClicked(event) {
        // Ignore right clicks
        if (event.button === 2) {
            return;
        }

        // Check if clicking on UI buttons
        const uiAction = this.context.uiManager.handleClick();
        if (uiAction) {
            this.context.handleUIAction(uiAction);
            return;
        }

        // Check if clicking on popup menu
        if (this.context.popupMenu.isVisible) {
            const result = this.context.popupMenu.handleClick();
            if (result) {
                this.context.handleMenuAction(result);
            }
        }
    }
}
