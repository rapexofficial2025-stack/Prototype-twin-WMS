# FROST WMS — Brokerage Truck Tracking Integration

## Ownership

The trucking brokerage owns and manages the truck GPS devices and GPS platform.

FROST WMS does not install GPS hardware in trucks and does not become the GPS source of truth.

## FROST WMS Role

FROST WMS receives truck tracking data for warehouse and loading-dock coordination.

```text
Brokerage GPS device
→ Brokerage tracking platform
→ Secure API / webhook
→ FROST WMS
→ Loading Dock Control screen
```

## Required Data From Brokerage

| Data | Use in FROST WMS |
|---|---|
| Truck / vehicle ID | Match to the Withdrawal Slip truck / plate number |
| Plate number | Display at the assigned dock |
| Latitude and longitude | Map location before arrival |
| GPS timestamp | Confirm how recent the position is |
| Speed / moving state | Identify approaching or stopped truck |
| ETA | Prepare checker and dock assignment |
| Trip / order reference | Match truck movement to the correct WR when provided |
| GPS device online state | Identify an unavailable tracker |

## Warehouse Status Logic

```text
Truck dispatched
→ En route
→ Near warehouse
→ Arrived at site
→ Coordinator assigns Dock
→ Docked
→ Loading
→ Completed / Departed
```

GPS can help identify `En route`, `Near warehouse`, and `Arrived at site`.

The coordinator remains responsible for confirming `Docked`, because GPS cannot prove that a truck is physically at a specific dock door.

## Planned Versus Actual Timing

GPS must be compared against the trip schedule; a truck can dispatch early and still arrive late.

| Time | Meaning |
|---|---|
| Planned dispatch time | Expected time the truck leaves origin |
| Actual dispatch time | GPS confirms the truck started moving |
| Planned arrival time | Expected warehouse arrival |
| Live ETA | Continuously calculated by the brokerage GPS platform |
| Actual site arrival | GPS enters the warehouse geofence |
| Actual docked time | Coordinator confirms the assigned dock |
| Loading complete time | Final pallet / WR completion scan |

FROST WMS should alert the coordinator when:

```text
Truck dispatched but ETA becomes late
Truck is late against its planned arrival time
Truck has arrived on site but is waiting for a dock
Truck is docked beyond the allowed loading time
GPS tracker stops updating
```

## Integration Prerequisites

Before implementation, request from the brokerage:

1. GPS platform name
2. API documentation or webhook documentation
3. Test API credentials
4. Truck / plate identifier format
5. Update frequency and rate limits
6. Permission to access only the trucks assigned to the warehouse
