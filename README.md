# Euclid's Sketchbook

**A P5.js Geometry Tool for Students**

A web-based geometry construction tool inspired by classical Euclidean geometry, built with p5.js. Create points, lines, circles, and line segments on a precise centimeter grid, with automatic intersection detection.

🔗 **[Try it live](https://joepjoosten.github.io/euclids-sketchbook/)**

## Features

### Drawing Tools
- **Points** - Add labeled points (A-Z) on grid intersections or intersection points
- **Lines** - Draw infinite lines through points with 5° angle snapping (or free angles when snapping to points)
- **Circles** - Create circles with customizable radius (0.5cm steps, 0.1cm with Shift key)
- **Line Segments** - Connect any two points or intersections

### Smart Snapping
- **Grid snapping** - 1cm precision grid for all geometry
- **Point snapping** - Lines and circles snap to existing points and intersections for exact constructions
- **Angle snapping** - 5° increments for lines, or free angles when passing through points
- **Radius snapping** - 0.5cm steps (hold Shift for 0.1cm precision)

### Automatic Intersections
The tool automatically calculates and displays intersection points between:
- Circle ↔ Circle
- Line ↔ Line
- Line ↔ Circle
- Line Segment ↔ Circle
- Line Segment ↔ Line
- Line Segment ↔ Line Segment

Intersection points can be clicked to upgrade them to labeled points.

### User Interface
- **Panning** - Drag the grid to navigate
- **Undo/Redo** - Full command history for all operations
- **Context menus** - Right-click points for drawing options
- **Visual feedback** - Hover indicators show clickable points and intersections
- **Responsive** - Resizable canvas that adapts to your screen

## Usage

### Creating Points
1. Click on any grid intersection
2. Select "Add Point" from the menu
3. Choose a letter (A-Z) to label the point

### Drawing Lines
1. Click on a point or intersection
2. Select "Draw Line" from the menu
3. Move mouse to set angle (snaps to 5° or to other points)
4. Click to finalize (right-click to cancel)

### Drawing Circles
1. Click on a point or intersection (will be the center)
2. Select "Draw Circle" from the menu
3. Move mouse to set radius (0.5cm steps, hold Shift for 0.1cm)
4. Click to finalize (right-click to cancel)

### Drawing Line Segments
1. Click on a point or intersection (first endpoint)
2. Select "Draw Line Segment" from the menu
3. Click on another point or intersection (second endpoint)
4. Right-click to cancel

### Keyboard Shortcuts
- **Shift** - Fine radius control (0.1cm steps) when drawing circles
- **Right-click** - Cancel current operation or close menu

## Technical Details

- Built with [p5.js v1.11.0](https://p5js.org/)
- Grid system: 1cm = 37.795275591 pixels (96 DPI)
- State machine architecture for drawing modes
- Command pattern for undo/redo functionality
- All geometry calculations in grid coordinates for precision

## Development

This is a client-side only application - simply open `index.html` in a web browser or serve the directory with any static file server.

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve
```

## License

MIT License - Feel free to use for educational purposes!

## Repository

[github.com/joepjoosten/euclids-sketchbook](https://github.com/joepjoosten/euclids-sketchbook)
