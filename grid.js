class Grid {
    constructor() {
        this.offsetX = width / 2;
        this.offsetY = height / 2;
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.tempOffsetX = 0;
        this.tempOffsetY = 0;
    }

    updateCenter() {
        // Adjust offset when window is resized to keep relative position
        this.offsetX = width / 2;
        this.offsetY = height / 2;
    }

    startDrag() {
        this.isDragging = true;
        this.dragStartX = mouseX;
        this.dragStartY = mouseY;
        this.tempOffsetX = this.offsetX;
        this.tempOffsetY = this.offsetY;
    }

    updateDrag() {
        if (this.isDragging) {
            this.offsetX = this.tempOffsetX + (mouseX - this.dragStartX);
            this.offsetY = this.tempOffsetY + (mouseY - this.dragStartY);
        }
    }

    endDrag() {
        this.isDragging = false;
    }

    draw() {
        background(245);

        // Draw grid
        stroke(220);
        strokeWeight(1);

        // Vertical lines
        let startX = (this.offsetX % GRID_SIZE);
        for (let x = startX; x < width; x += GRID_SIZE) {
            line(x, 0, x, height);
        }

        // Horizontal lines
        let startY = (this.offsetY % GRID_SIZE);
        for (let y = startY; y < height; y += GRID_SIZE) {
            line(0, y, width, y);
        }

        // Draw coordinate axes
        this.drawAxes();
    }

    drawAxes() {
        push();

        // Calculate origin position
        let originX = this.offsetX;
        let originY = this.offsetY;

        // Draw axes
        stroke(100);
        strokeWeight(2);

        // Y-axis
        line(originX, 0, originX, height);
        // X-axis
        line(0, originY, width, originY);

        // Draw tick marks and numbers every cm
        strokeWeight(1);
        let tickSize = 8;

        // Setup text properties
        textAlign(CENTER, TOP);
        textSize(12);
        fill(100);
        noStroke();

        // X-axis ticks and numbers (positive)
        let xNum = 0;
        for (let x = originX; x < width; x += GRID_SIZE) {
            stroke(100);
            strokeWeight(1);
            line(x, originY - tickSize/2, x, originY + tickSize/2);

            if (xNum !== 0) {
                noStroke();
                fill(100);
                text(xNum, x, originY + tickSize);
            }
            xNum++;
        }

        // X-axis ticks and numbers (negative)
        xNum = -1;
        for (let x = originX - GRID_SIZE; x > 0; x -= GRID_SIZE) {
            stroke(100);
            strokeWeight(1);
            line(x, originY - tickSize/2, x, originY + tickSize/2);

            noStroke();
            fill(100);
            text(xNum, x, originY + tickSize);
            xNum--;
        }

        // Y-axis ticks and numbers (negative - down is positive in screen coords)
        textAlign(RIGHT, CENTER);
        let yNum = 1;
        for (let y = originY + GRID_SIZE; y < height; y += GRID_SIZE) {
            stroke(100);
            strokeWeight(1);
            line(originX - tickSize/2, y, originX + tickSize/2, y);

            noStroke();
            fill(100);
            text(-yNum, originX - tickSize, y);
            yNum++;
        }

        // Y-axis ticks and numbers (positive - up is negative in screen coords)
        yNum = 1;
        for (let y = originY - GRID_SIZE; y > 0; y -= GRID_SIZE) {
            stroke(100);
            strokeWeight(1);
            line(originX - tickSize/2, y, originX + tickSize/2, y);

            noStroke();
            fill(100);
            text(yNum, originX - tickSize, y);
            yNum++;
        }

        // Draw origin point
        fill(100);
        noStroke();
        circle(originX, originY, 6);

        // Draw "0" at origin
        textAlign(RIGHT, TOP);
        text("0", originX - tickSize, originY + tickSize);

        pop();
    }
}
