// Idle state - default state for navigation and grid interaction
class IdleState extends State {
    constructor(context) {
        super(context);
    }

    update() {
        // Check if mouse is near a grid point
        this.context.isNearGrid = isNearGridPoint(
            mouseX,
            mouseY,
            this.context.grid.offsetX,
            this.context.grid.offsetY
        );

        // Check if mouse is near an intersection point
        this.context.nearestIntersection = getNearestIntersectionPoint(
            mouseX,
            mouseY,
            this.context.grid.offsetX,
            this.context.grid.offsetY,
            this.context.geometryManager.intersectionPoints
        );
    }

    draw() {
        // Draw hover indicator on intersection points
        if (this.context.nearestIntersection && !this.context.popupMenu.isVisible && !this.context.grid.isDragging) {
            push();
            // Draw intersection point at full size like a labeled point
            fill(100);
            noStroke();
            circle(this.context.nearestIntersection.screenX, this.context.nearestIntersection.screenY, 8);

            // Draw orange highlight around it
            fill(255, 150, 0, 100);
            noStroke();
            circle(this.context.nearestIntersection.screenX, this.context.nearestIntersection.screenY, 12);
            pop();
            cursor(HAND);
        }
        // Draw hover indicator on grid points
        else if (this.context.isNearGrid && !this.context.popupMenu.isVisible && !this.context.grid.isDragging) {
            const gridPoint = getNearestGridPoint(mouseX, mouseY, this.context.grid.offsetX, this.context.grid.offsetY);
            push();
            fill(0, 150, 255, 100);
            noStroke();
            circle(gridPoint.x, gridPoint.y, 12);
            pop();

            cursor(HAND);
        } else if (this.context.popupMenu.isVisible) {
            // Show hover indicator for the target point even when menu is visible
            const targetPos = this.context.popupMenu.getTargetPosition();
            push();
            fill(0, 150, 255, 100);
            noStroke();
            circle(targetPos.x, targetPos.y, 12);
            pop();

            cursor(ARROW);
        } else {
            cursor(this.context.grid.isDragging ? MOVE : ARROW);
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
