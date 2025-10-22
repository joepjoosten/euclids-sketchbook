// State for drawing a circle
class DrawCircleState extends State {
    constructor(context, centerGridX, centerGridY) {
        super(context);
        this.centerGridX = centerGridX;
        this.centerGridY = centerGridY;
        this.radius = 0.5;
        this.radiusStepSize = 0.5; // Default step size in cm
        this.radiusStepSizeFine = 0.1; // Fine step size when shift is pressed
        this.isSnappedToPoint = false;
    }

    enter() {
        // Close the popup menu when entering this state
        this.context.popupMenu.hide();
    }

    update() {
        // Convert grid coordinates to current screen position
        const centerScreen = gridToScreen(
            this.centerGridX,
            this.centerGridY,
            this.context.grid.offsetX,
            this.context.grid.offsetY
        );

        // First check if mouse is near an intersection point
        const nearestIntersection = getNearestIntersectionPoint(
            mouseX,
            mouseY,
            this.context.grid.offsetX,
            this.context.grid.offsetY,
            this.context.geometryManager.intersectionPoints
        );

        if (nearestIntersection &&
            !(nearestIntersection.gridX === this.centerGridX && nearestIntersection.gridY === this.centerGridY)) {
            // Snap to intersection point - calculate exact distance
            const dx = nearestIntersection.gridX - this.centerGridX;
            const dy = nearestIntersection.gridY - this.centerGridY;
            this.radius = Math.sqrt(dx * dx + dy * dy);
            this.isSnappedToPoint = true;
            return;
        }

        // Check if mouse is near a labeled point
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

        if (isNearGrid && hasPoint &&
            !(gridCoords.x === this.centerGridX && gridCoords.y === this.centerGridY)) {
            // Snap to labeled point - calculate exact distance
            const dx = gridCoords.x - this.centerGridX;
            const dy = gridCoords.y - this.centerGridY;
            this.radius = Math.sqrt(dx * dx + dy * dy);
            this.isSnappedToPoint = true;
            return;
        }

        // Not near any point, use step size snapping
        this.isSnappedToPoint = false;
        const stepSize = keyIsDown(SHIFT) ? this.radiusStepSizeFine : this.radiusStepSize;

        // Calculate distance from center to mouse in cm, snapped to step size
        const dx = mouseX - centerScreen.x;
        const dy = mouseY - centerScreen.y;
        const distancePixels = Math.sqrt(dx * dx + dy * dy);
        const distanceCm = distancePixels / GRID_SIZE;
        this.radius = Math.max(stepSize, Math.round(distanceCm / stepSize) * stepSize);
    }

    draw() {
        const centerScreen = gridToScreen(
            this.centerGridX,
            this.centerGridY,
            this.context.grid.offsetX,
            this.context.grid.offsetY
        );

        // Draw preview circle
        push();
        noFill();
        stroke(255, 100, 0, 150);
        strokeWeight(2);
        const radiusPixels = this.radius * GRID_SIZE;
        ellipse(centerScreen.x, centerScreen.y, radiusPixels * 2, radiusPixels * 2);

        // Draw center point
        fill(0, 150, 255, 100);
        noStroke();
        circle(centerScreen.x, centerScreen.y, 12);

        // Draw radius label (show more precision when snapped to point)
        fill(50);
        textAlign(CENTER, CENTER);
        textSize(12);
        if (this.isSnappedToPoint) {
            text(`r = ${this.radius.toFixed(2)} cm`, mouseX, mouseY - 20);
        } else {
            text(`r = ${this.radius.toFixed(1)} cm`, mouseX, mouseY - 20);
        }
        pop();

        cursor(this.isSnappedToPoint ? HAND : CROSS);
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

        // Finalize the circle
        const command = new AddCircleCommand(
            this.context.geometryManager,
            this.centerGridX,
            this.centerGridY,
            this.radius
        );
        this.context.historyManager.executeCommand(command);
        return new IdleState(this.context);
    }
}
