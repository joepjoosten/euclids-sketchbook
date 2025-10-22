class GeometryManager {
    constructor() {
        this.points = [];
        this.circles = [];
        this.lines = [];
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

    addLine(pointGridX, pointGridY, angleDegrees) {
        const line = {
            pointGridX: pointGridX,
            pointGridY: pointGridY,
            angleDegrees: angleDegrees,
            id: this.nextId++
        };
        this.lines.push(line);
        this.updateIntersections(); // Recalculate intersections when line is added
        return line;
    }

    removeLine(line) {
        const index = this.lines.indexOf(line);
        if (index > -1) {
            this.lines.splice(index, 1);
            this.updateIntersections(); // Recalculate intersections when line is removed
        }
    }

    // Calculate all intersections
    updateIntersections() {
        this.intersectionPoints = [];

        // Check all pairs of circles
        for (let i = 0; i < this.circles.length; i++) {
            for (let j = i + 1; j < this.circles.length; j++) {
                const intersections = this.findCircleCircleIntersections(this.circles[i], this.circles[j]);
                this.intersectionPoints.push(...intersections);
            }
        }

        // Check all pairs of lines
        for (let i = 0; i < this.lines.length; i++) {
            for (let j = i + 1; j < this.lines.length; j++) {
                const intersection = this.findLineLineIntersection(this.lines[i], this.lines[j]);
                if (intersection) {
                    this.intersectionPoints.push(intersection);
                }
            }
        }

        // Check all line-circle intersections
        for (let lineObj of this.lines) {
            for (let circle of this.circles) {
                const intersections = this.findLineCircleIntersections(lineObj, circle);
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

    // Find intersection point between two lines
    findLineLineIntersection(line1, line2) {
        // Convert to line equations: ax + by = c
        const angle1Rad = (line1.angleDegrees * Math.PI) / 180;
        const angle2Rad = (line2.angleDegrees * Math.PI) / 180;

        // Direction vectors
        const dx1 = Math.cos(angle1Rad);
        const dy1 = Math.sin(angle1Rad);
        const dx2 = Math.cos(angle2Rad);
        const dy2 = Math.sin(angle2Rad);

        // Check if lines are parallel
        const det = dx1 * dy2 - dy1 * dx2;
        if (Math.abs(det) < 0.0001) return null; // Parallel lines

        // Calculate intersection point
        const px1 = line1.pointGridX;
        const py1 = line1.pointGridY;
        const px2 = line2.pointGridX;
        const py2 = line2.pointGridY;

        const t = ((px2 - px1) * dy2 - (py2 - py1) * dx2) / det;

        return {
            gridX: px1 + t * dx1,
            gridY: py1 + t * dy1
        };
    }

    // Find intersection points between a line and a circle
    findLineCircleIntersections(lineObj, circle) {
        const cx = circle.centerGridX;
        const cy = circle.centerGridY;
        const r = circle.radiusCm;

        const px = lineObj.pointGridX;
        const py = lineObj.pointGridY;
        const angleRad = (lineObj.angleDegrees * Math.PI) / 180;
        const dx = Math.cos(angleRad);
        const dy = Math.sin(angleRad);

        // Translate to make circle centered at origin
        const fx = px - cx;
        const fy = py - cy;

        // Quadratic equation coefficients for line-circle intersection
        const a = dx * dx + dy * dy;
        const b = 2 * (fx * dx + fy * dy);
        const c = fx * fx + fy * fy - r * r;

        const discriminant = b * b - 4 * a * c;

        if (discriminant < 0) return []; // No intersection

        const intersections = [];
        const sqrtDisc = Math.sqrt(discriminant);

        // First intersection
        const t1 = (-b - sqrtDisc) / (2 * a);
        intersections.push({
            gridX: px + t1 * dx,
            gridY: py + t1 * dy
        });

        // Second intersection (if not tangent)
        if (discriminant > 0.0001) {
            const t2 = (-b + sqrtDisc) / (2 * a);
            intersections.push({
                gridX: px + t2 * dx,
                gridY: py + t2 * dy
            });
        }

        return intersections;
    }

    draw(offsetX, offsetY) {
        push();

        // Draw all lines
        stroke(0, 150, 0);
        strokeWeight(2);

        for (let lineObj of this.lines) {
            const pointPos = gridToScreen(lineObj.pointGridX, lineObj.pointGridY, offsetX, offsetY);
            const angleRad = (lineObj.angleDegrees * Math.PI) / 180;

            // Draw line extending far beyond canvas in both directions
            // Note: screen y-axis is inverted, so we negate sin component
            const extension = 10000; // Large number to extend line
            const x1 = pointPos.x - extension * Math.cos(angleRad);
            const y1 = pointPos.y + extension * Math.sin(angleRad); // + because screen y is inverted
            const x2 = pointPos.x + extension * Math.cos(angleRad);
            const y2 = pointPos.y - extension * Math.sin(angleRad); // - because screen y is inverted

            line(x1, y1, x2, y2);
        }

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
