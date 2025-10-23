class PopupMenu {
    constructor(geometryManager) {
        this.geometryManager = geometryManager;
        this.isVisible = false;
        this.mode = 'main'; // 'main' or 'selectLetter'
        this.x = 0;
        this.y = 0;
        this.gridX = 0;
        this.gridY = 0;
        this.targetScreenX = 0;
        this.targetScreenY = 0;
        this.width = 120;
        this.itemHeight = 30;
        this.mainItems = [
            { label: 'Add Point', action: 'addPoint' },
            { label: 'Draw Line Segment', action: 'drawLineSegment' },
            { label: 'Draw Circle', action: 'drawCircle' },
            { label: 'Draw Line', action: 'drawLine' }
        ];
        this.items = this.mainItems;
    }

    show(x, y, gridX, gridY, isIntersection = false, hasPoint = false, canDrawSegment = true) {
        this.isVisible = true;
        this.mode = 'main';

        // Filter items based on context
        if (isIntersection) {
            // Show all options for intersections (can upgrade to point or use for drawing)
            this.items = [
                { label: 'Add Point', action: 'addPoint' }
            ];
            // Only show line segment if there are other points/intersections available
            if (canDrawSegment) {
                this.items.push({ label: 'Draw Line Segment', action: 'drawLineSegment' });
            }
            this.items.push(
                { label: 'Draw Circle', action: 'drawCircle' },
                { label: 'Draw Line', action: 'drawLine' }
            );
        } else if (hasPoint) {
            // Don't show "Add Point", show drawing options only
            this.items = [];
            // Only show line segment if there are other points/intersections available
            if (canDrawSegment) {
                this.items.push({ label: 'Draw Line Segment', action: 'drawLineSegment' });
            }
            this.items.push(
                { label: 'Draw Circle', action: 'drawCircle' },
                { label: 'Draw Line', action: 'drawLine' }
            );
        } else {
            // Empty grid point - no line segment option (need existing points/intersections)
            this.items = [
                { label: 'Add Point', action: 'addPoint' },
                { label: 'Draw Circle', action: 'drawCircle' },
                { label: 'Draw Line', action: 'drawLine' }
            ];
        }

        this.x = x + 10;
        this.y = y + 10;
        this.gridX = gridX;
        this.gridY = gridY;
        this.targetScreenX = x;
        this.targetScreenY = y;
    }

    showLetterSelection(gridX, gridY) {
        this.isVisible = true;
        this.mode = 'selectLetter';

        // Get available letters from geometry manager
        const availableLetters = this.geometryManager.getAvailableLetters();

        // Generate letter selection items for available letters only
        this.items = availableLetters.map(letter => ({
            label: letter,
            action: 'selectLetter',
            data: letter
        }));

        // Keep same menu position, don't update x and y
        this.gridX = gridX;
        this.gridY = gridY;
        // targetScreenX and targetScreenY remain unchanged
        this.width = 60; // Narrower for single letters
    }

    hide() {
        this.isVisible = false;
        this.mode = 'main';
        this.items = this.mainItems;
        this.width = 120;
        this.targetScreenX = 0;
        this.targetScreenY = 0;
    }

    getTargetPosition() {
        return {
            x: this.targetScreenX,
            y: this.targetScreenY
        };
    }

    draw() {
        if (!this.isVisible) return;

        push();

        // Draw menu background
        fill(255);
        stroke(150);
        strokeWeight(1);
        rect(this.x, this.y, this.width, this.items.length * this.itemHeight);

        // Draw menu items
        textAlign(LEFT, CENTER);
        textSize(14);
        noStroke();

        for (let i = 0; i < this.items.length; i++) {
            const itemY = this.y + i * this.itemHeight;

            // Highlight on hover
            if (this.isHoveringItem(i)) {
                fill(230);
                rect(this.x, itemY, this.width, this.itemHeight);
            }

            // Draw text
            fill(50);
            text(this.items[i].label, this.x + 10, itemY + this.itemHeight / 2);
        }

        pop();
    }

    isHoveringItem(index) {
        if (!this.isVisible) return false;

        const itemY = this.y + index * this.itemHeight;
        return mouseX >= this.x &&
               mouseX <= this.x + this.width &&
               mouseY >= itemY &&
               mouseY <= itemY + this.itemHeight;
    }

    isHovering() {
        if (!this.isVisible) return false;

        return mouseX >= this.x &&
               mouseX <= this.x + this.width &&
               mouseY >= this.y &&
               mouseY <= this.y + this.items.length * this.itemHeight;
    }

    handleClick() {
        if (!this.isVisible) return null;

        for (let i = 0; i < this.items.length; i++) {
            if (this.isHoveringItem(i)) {
                const item = this.items[i];
                const result = {
                    action: item.action,
                    gridX: this.gridX,
                    gridY: this.gridY,
                    data: item.data
                };

                // Don't hide for main menu items that lead to submenus
                if (this.mode !== 'main' || item.action !== 'addPoint') {
                    this.hide();
                }

                return result;
            }
        }

        return null;
    }
}
