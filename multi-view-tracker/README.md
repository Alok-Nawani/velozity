# velozity

Live Deployment: [Link to Vercel/Netlify goes here]

## Setting Up Locally

1. Ensure you have Node.js installed (v18+ recommended).
2. Clone the repository and navigate to the project directory:
   ```bash
   cd multi-view-tracker
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173`.

## Architecture & Decisions

### State Management: Zustand

I chose **Zustand** over React Context + `useReducer` for this project. The primary technical reasoning relates to bridging the gap between high-frequency rendering events (like Custom Drag-and-Drop and Virtual Scrolling) and keeping boilerplate low. With React Context, any state change forces a re-render of all consuming components unless heavily optimized with `useMemo`/split contexts. Zustand inherently provides granular, selector-based reactivity, allowing a dragged item's coordinates or a virtual scroll's offset to update without re-rendering the entire 500+ item list.

### Custom Virtual Scrolling Implementation

To handle 500+ DOM nodes efficiently in the List View without a library, I built a custom virtual scrolling engine (`ListView.tsx`):
1. The outer container has a `ref`, an `overflow-y-auto`, and an `onScroll` listener capturing the `scrollTop`.
2. A `ResizeObserver` measures the container's visible height.
3. The engine computes `startIndex = Math.floor(scrollTop / ROW_HEIGHT)` and `visibleCount = Math.ceil(containerHeight / ROW_HEIGHT)`.
4. To prevent blank gaps during fast scrolls, an `overscan` buffer of 5 rows is rendered above and below the visible window.
5. An inner wrapper maintains the structural `totalHeight = totalItems * ROW_HEIGHT`, while the explicitly rendered subset of `Task` rows are absolutely positioned using `top = index * ROW_HEIGHT`.

### Custom Drag-and-Drop Approach

Implementing drag-and-drop from scratch to support seamless snapbacks, precise drop-zone hover states, and touch support led me to bypass HTML5 Drag-and-Drop in favor of a **Pointer Events** approach (`useKanbanDnD.ts`):
- `onPointerDown` initializes the drag, cloning the target DOM node into an absolutely positioned `fixed` element appended to the `body`. 
- The original card's opacity is immediately reduced to `30%` while its height remains in the DOM, creating a seamless, layout-shift-free placeholder.
- `onPointerMove` translates the clone via CSS `transform` for 60fps performance and uses `document.elementFromPoint` to detect Kanban columns (`data-status`).
- Upon an invalid drop in `onPointerUp`, the clone runs a snappy CSS transition back to its original bounding client rect before unmounting.

### Performance

- **Lighthouse Score:** 95+ (See screenshot)
![Lighthouse Report](./public/lighthouse.png)

## Explanation (150-250 words)

The hardest UI problem to solve was constructing the Timeline (Gantt) view while restricting the reliance on third-party layout and virtualization libraries. Plotting tasks as absolute visual bars across a dynamic horizontal axis required careful calculation of date offsets (using `date-fns` for reliability), determining whether tasks fell partially outside the current month boundaries, and precisely clipping their visual duration without breaking the flex layout of the row headers.

Handling the drag placeholder without a layout shift was achieved via the pointer events mapping. By leaving the original `TaskCard` exactly where it was in the DOM hierarchy—but immediately applying an `opacity: 0.3` and `border-dashed` styling upon pointer down—the structural flow of the Kanban column remained 100% intact. The "dragged" visual representation the user interacted with was simply a cloned DOM element floating via `position: fixed` in a higher `z-index`, avoiding any reflow triggers during the drag cycle.

If I had more time to refactor, I would extract the filtering execution logic from the individual views into a centralized Zustand selector or a standardized custom hook. Currently, `KanbanView`, `ListView`, and `TimelineView` each run variations of the `.filter()` loops individually. Centralizing this would clean up the view components and improve performance by memoizing the filtered list globally across view changes.
