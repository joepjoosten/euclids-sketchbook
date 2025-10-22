// State for drawing a line
class DrawLineState extends State {
    constructor(context, pointGridX, pointGridY) {
        super(context);
        this.pointGridX = pointGridX;
        this.pointGridY = pointGridY;
        this.angle = 0;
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

        // Calculate angle from point to mouse, snapped to 5 degree increments
        // Note: screen y-axis is inverted, so we negate dy to get proper grid angle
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

        // Draw preview line
        push();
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

        // Draw angle label
        fill(50);
        textAlign(CENTER, CENTER);
        textSize(12);
        text(`${this.angle}°`, mouseX, mouseY - 20);
        pop();

        cursor(CROSS);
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
