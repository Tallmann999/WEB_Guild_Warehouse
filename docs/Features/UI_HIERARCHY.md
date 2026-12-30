# Workshop84 · интерфейс Roblox

```text
PlayerGui
└─ Workshop84 (ScreenGui)
   ├─ HUD (Frame)
   │  ├─ Task, Clock, Note (TextLabel)
   │  ├─ Main, Extra, Stock, Store, Yard, Assist (TextButton)
   │  ├─ Sort1…8, Chest1…8, Parcel, Touch (TextButton)
   │  ├─ Order (Frame) → Item{id} (Frame) → Find (TextButton)
   │  ├─ DraggedStock, StockFeedback (Frame)
   │  └─ Contents (Frame) → Scroll (ScrollingFrame) → Take{id} (TextButton)
   ├─ Gold (Frame) → Balance (TextLabel)
   ├─ Restoration (Frame) → WorkMat (Frame) → Find (ViewportFrame), Store (TextButton), Hint, Progress
   └─ GuildStore (Frame)
      ├─ Panel (Frame) → Shelves (ScrollingFrame) → Offer{n} (Frame) / Find{id} (TextButton / Frame)
      └─ Inspect (Frame) → Card (Frame) → Preview (ViewportFrame)
```
