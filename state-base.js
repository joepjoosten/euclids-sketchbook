// Base State class
class State {
    constructor(context) {
        this.context = context;
    }

    // Called when entering this state
    enter() {}

    // Called when exiting this state
    exit() {}

    // Called every frame
    update() {}

    // Called every frame to draw state-specific UI
    draw() {}

    // Mouse event handlers
    mousePressed(event) {}
    mouseReleased(event) {}
    mouseClicked(event) {}

    // Return next state or null to stay in current state
    getNextState() {
        return null;
    }
}
