# FROST WMS — Digital Twin Pallet Interaction

## Scope

This defines the reusable location pattern and pallet interaction behavior for every cold room and rack column. It does not define the final pallet-detail fields; those will be agreed separately.

## Canonical Location Pattern

Every pallet position uses the same location address:

```text
RM{room}-CO{column}-L{layer}-D{depth}
```

Example:

```text
RM1-CO2-LA-D4
```

Meaning:

| Segment | Meaning |
|---|---|
| `RM1` | Room 1 |
| `CO2` | Column 2 |
| `LA` | Layer A — lowest layer |
| `D4` | Depth 4 — rear-most pallet position, nearest the wall |

Depth direction:

```text
Driveway → D1 → D2 → D3 → D4 → Rear Wall
```

Layer direction:

```text
Bottom → A → B → C → D → E → F → G → Top
```

## Reusable Room Structure

All rooms use the same rack-addressing pattern:

```text
30 columns per room
├── Left wing: CO1 to CO15
└── Right wing: CO16 to CO30

Each column
├── Layers: A to G
└── Depths: D1 to D4
```

Maximum pallet positions per room:

```text
30 columns × 7 layers × 4 depths = 840 pallet positions
```

## Visual Load Rules

One pallet position uses lightweight geometry only:

```text
Black pallet base
+ one load box representing the total load
```

| Load percentage | Load-box height | Digital Twin color |
|---:|---|---|
| 0% | No load box; pallet base only | Red pallet state |
| 1% to 10% | Scales to load percentage | Orange |
| 20% to 50% | Scales to load percentage | Yellow |
| 60% to 100% | Full-height load box | Light green |

Use a clear light green for 60% and above. Do not use dark green for normal loaded pallet locations.

The Digital Twin must not render individual cartons for each pallet during the room-level view.

## Interaction Rules

### Column hover

Hovering a column boundary/upright highlights its complete storage block:

- The upright boundary
- The storage volume immediately assigned to that upright
- All layers A–G
- All depths D1–D4
- The aligned column number

### Pallet hover

Hovering an individual pallet location does not highlight the entire column.

It highlights only that pallet location and displays a concise location label:

```text
RM1-CO2-LA-D4
```

### Pallet click

Clicking an individual pallet location:

- Keeps the 3D room visually clean
- Highlights only the selected pallet location
- Opens the Pallet Details panel outside the 3D scene
- Does not place permanent text or detail cards on top of the pallet

## Pallet Details Panel Placement

The selected pallet’s details appear in a dedicated panel:

- Preferred: right-side panel, below Room Information and Occupancy Overview
- Alternative: lower panel below the 3D scene

Final placement and fields will be defined in the future pallet-detail specification.
