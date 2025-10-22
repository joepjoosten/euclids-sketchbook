// State for drawing a line
class DrawLineState extends State {
    constructor(context, pointGridX, pointGridY) {
        super(context);
        this.pointGridX = pointGridX;
        this.pointGridY = pointGridY;
        this.angle = 0;
        this.isSnappedToPoint = false;
    }

    enter() {
        // Close the popup menu when entering this state
        this.context.popupMenu.hide();
    }

    update() {
        // Convert grid coordinates to current screen position
        const pointScreen = gridToScreen(
            this.pointGridX,
            this.pointGridY,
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
            !(nearestIntersection.gridX === this.pointGridX && nearestIntersection.gridY === this.pointGridY)) {
            // Snap to intersection point
            const dx = nearestIntersection.gridX - this.pointGridX;
            const dy = nearestIntersection.gridY - this.pointGridY;
            const angleRad = Math.atan2(dy, dx);
            const angleDeg = (angleRad * 180) / Math.PI;
            this.angle = angleDeg;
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
            !(gridCoords.x === this.pointGridX && gridCoords.y === this.pointGridY)) {
            // Snap to labeled point
            const dx = gridCoords.x - this.pointGridX;
            const dy = gridCoords.y - this.pointGridY;
            const angleRad = Math.atan2(dy, dx);
            const angleDeg = (angleRad * 180) / Math.PI;
            this.angle = angleDeg;
            this.isSnappedToPoint = true;
            return;
        }

        // Not near any point, use 5 degree snap
        this.isSnappedToPoint = false;
        const dx = mouseX - pointScreen.x;
        const dy = -(mouseY - pointScreen.y); // Negate to convert screen coords to grid coords
        const angleRad = Math.atan2(dy, dx);
        const angleDeg = (angleRad * 180) / Math.PI;
        this.angle = Math.round(angleDeg / 5) * 5; // Snap to 5 degree increments
    }

    draw() {
        const pointScreen = gridToScreen(
            this.pointGridX,
            this.pointGridY,
            this.context.grid.offsetX,
            this.context.grid.offsetY
        );

        push();

        // Draw preview line
        stroke(0, 150, 0, 150);
        strokeWeight(2);

        const angleRadSnapped = (this.angle * Math.PI) / 180;
        const extension = 10000;
        const x1 = pointScreen.x - extension * Math.cos(angleRadSnapped);
        const y1 = pointScreen.y + extension * Math.sin(angleRadSnapped); // + because screen y is inverted
        const x2 = pointScreen.x + extension * Math.cos(angleRadSnapped);
        const y2 = pointScreen.y - extension * Math.sin(angleRadSnapped); // - because screen y is inverted
        line(x1, y1, x2, y2);

        // Draw point
        fill(0, 150, 255, 100);
        noStroke();
        circle(pointScreen.x, pointScreen.y, 12);

        // Draw angle label (rounded to 1 decimal if snapped to point, otherwise show degree snap)
        fill(50);
        textAlign(CENTER, CENTER);
        textSize(12);
        if (this.isSnappedToPoint) {
            text(`${this.angle.toFixed(1)}°`, mouseX, mouseY - 20);
        } else {
            text(`${this.angle}°`, mouseX, mouseY - 20);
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

        // Finalize the line
        const command = new AddLineCommand(
            this.context.geometryManager,
            this.pointGridX,
            this.pointGridY,
            this.angle
        );
        this.context.historyManager.executeCommand(command);
        return new IdleState(this.context);
    }
}
