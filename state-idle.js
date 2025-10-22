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
    }

    draw() {
        // Draw hover indicator on grid points
        if (this.context.isNearGrid && !this.context.popupMenu.isVisible && !this.context.grid.isDragging) {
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

        // Check if clicking on a grid point
        if (this.context.isNearGrid) {
            const gridPoint = getNearestGridPoint(mouseX, mouseY, this.context.grid.offsetX, this.context.grid.offsetY);
            const gridCoords = screenToGrid(gridPoint.x, gridPoint.y, this.context.grid.offsetX, this.context.grid.offsetY);
            this.context.popupMenu.show(gridPoint.x, gridPoint.y, gridCoords.x, gridCoords.y);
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
