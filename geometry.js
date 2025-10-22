class GeometryManager {
    constructor() {
        this.points = [];
        this.circles = [];
        this.intersectionPoints = []; // Computed intersection points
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
        this.updateIntersections(); // Recalculate intersections when circle is added
        return circle;
    }

    removeCircle(circle) {
        const index = this.circles.indexOf(circle);
        if (index > -1) {
            this.circles.splice(index, 1);
            this.updateIntersections(); // Recalculate intersections when circle is removed
        }
    }

    // Calculate all circle-circle intersections
    updateIntersections() {
        this.intersectionPoints = [];

        // Check all pairs of circles
        for (let i = 0; i < this.circles.length; i++) {
            for (let j = i + 1; j < this.circles.length; j++) {
                const intersections = this.findCircleCircleIntersections(this.circles[i], this.circles[j]);
                this.intersectionPoints.push(...intersections);
            }
        }
    }

    // Find intersection points between two circles
    // Using mathematical formula for circle-circle intersection
    findCircleCircleIntersections(circle1, circle2) {
        const x1 = circle1.centerGridX;
        const y1 = circle1.centerGridY;
        const r1 = circle1.radiusCm;

        const x2 = circle2.centerGridX;
        const y2 = circle2.centerGridY;
        const r2 = circle2.radiusCm;

        // Distance between centers
        const dx = x2 - x1;
        const dy = y2 - y1;
        const d = Math.sqrt(dx * dx + dy * dy);

        // No intersection cases
        if (d > r1 + r2) return []; // Too far apart
        if (d < Math.abs(r1 - r2)) return []; // One circle inside the other
        if (d === 0 && r1 === r2) return []; // Coincident circles

        // Calculate intersection points
        const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
        const h = Math.sqrt(r1 * r1 - a * a);

        // Point on line between centers
        const px = x1 + a * dx / d;
        const py = y1 + a * dy / d;

        // Intersection points
        const intersections = [];

        // First intersection point
        intersections.push({
            gridX: px + h * dy / d,
            gridY: py - h * dx / d
        });

        // Second intersection point (if not tangent)
        if (h > 0.0001) { // Small epsilon to handle floating point errors
            intersections.push({
                gridX: px - h * dy / d,
                gridY: py + h * dx / d
            });
        }

        return intersections;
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

        // Draw intersection points (unlabeled, smaller)
        fill(100);
        noStroke();

        for (let intersection of this.intersectionPoints) {
            const screenPos = gridToScreen(intersection.gridX, intersection.gridY, offsetX, offsetY);
            circle(screenPos.x, screenPos.y, 5);
        }

        // Draw all labeled points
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
