class GeometryManager {
    constructor() {
        this.points = [];
        this.circles = [];
        this.nextId = 0;
    }

    addPoint(gridX, gridY, letter) {
        const point = {
            gridX: gridX,
            gridY: gridY,
            id: this.nextId++,
            letter: letter
        };
        this.points.push(point);
        return point;
    }

    removePoint(point) {
        const index = this.points.indexOf(point);
        if (index > -1) {
            this.points.splice(index, 1);
        }
    }

    addCircle(centerGridX, centerGridY, radiusCm) {
        const circle = {
            centerGridX: centerGridX,
            centerGridY: centerGridY,
            radiusCm: radiusCm,
            id: this.nextId++
        };
        this.circles.push(circle);
        return circle;
    }

    removeCircle(circle) {
        const index = this.circles.indexOf(circle);
        if (index > -1) {
            this.circles.splice(index, 1);
        }
    }

    draw(offsetX, offsetY) {
        push();

        // Draw all circles
        noFill();
        stroke(255, 100, 0);
        strokeWeight(2);

        for (let circle of this.circles) {
            const centerPos = gridToScreen(circle.centerGridX, circle.centerGridY, offsetX, offsetY);
            const radiusPixels = circle.radiusCm * GRID_SIZE;
            ellipse(centerPos.x, centerPos.y, radiusPixels * 2, radiusPixels * 2);
        }

        // Draw all points
        fill(0, 100, 255);
        noStroke();

        for (let point of this.points) {
            const screenPos = gridToScreen(point.gridX, point.gridY, offsetX, offsetY);
            circle(screenPos.x, screenPos.y, 8);

            // Draw label with letter
            fill(50);
            textAlign(CENTER, BOTTOM);
            textSize(12);
            text(point.letter, screenPos.x, screenPos.y - 10);
        }

        pop();
    }
}
