# FROST WMS — Pilot Demo Flow

## Purpose

Demonstrate a semi-working warehouse workflow without replacing the current system or migrating production data.

## Demo Scope

```text
Web WMS Dashboard
        ↓
Display Mobile Operations QR Code
        ↓
Warehouse worker opens Mobile Operations on phone
        ↓
Select / scan a mock pallet
        ↓
Confirm a mock put-away location
        ↓
Web WMS receives a live demo update
        ↓
Digital Twin changes that pallet location
        ↓
Supervisor sees the updated room state
```

## Pilot Screens

### Web WMS

- Dashboard with a **Mobile Operations** QR entry point
- Digital Twin Room 1
- Mock live-update status
- Selected pallet and location state

### Mobile Operations

- Install App screen for PWA installation
- Worker entry screen
- Scan / enter pallet ID
- Select Room, Column, Layer, and Depth
- Confirm Put-Away button
- Completion screen

## Demo Data

All inventory, staff, pallet, and location data is mock demo data. No old-system records are changed and no production workflow is replaced.

## Acceptance Test

1. Open the web WMS.
2. Open Mobile Operations from the QR entry point.
3. Enter a mock pallet ID.
4. Assign the pallet to `RM1-CO2-LA-D4`.
5. Confirm put-away.
6. Confirm the web Digital Twin marks that location as occupied.

## Future Conversion

The demo flow can later be connected to Firebase for real multi-device updates, authentication, barcode scanning, audit records, notifications, and live inventory.
