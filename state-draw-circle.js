// State for drawing a circle
class DrawCircleState extends State {
    constructor(context, centerGridX, centerGridY) {
        super(context);
        this.centerGridX = centerGridX;
        this.centerGridY = centerGridY;
        this.radius = 1;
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

        // Calculate distance from center to mouse in cm, snapped to whole cm
        const dx = mouseX - centerScreen.x;
        const dy = mouseY - centerScreen.y;
        const distancePixels = Math.sqrt(dx * dx + dy * dy);
        this.radius = Math.max(1, Math.round(distancePixels / GRID_SIZE));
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

        // Draw radius label
        fill(50);
        textAlign(CENTER, CENTER);
        textSize(12);
        text(`r = ${this.radius} cm`, mouseX, mouseY - 20);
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
