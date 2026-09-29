# FROST WMS — Warehouse Monitoring

## Scope

This documentation covers monitoring **inside the warehouse only**. It excludes logistics, delivery, riders, transport routing, and external fleet operations.

## Warehouse Navigation

```text
Dashboard
├── Cold Rooms
│   ├── Cold Rooms 1–10
│   ├── Temperature Monitoring
│   ├── Humidity Monitoring
│   ├── Defrost Monitoring
│   ├── Evaporator Monitoring
│   ├── Door Monitoring
│   ├── Alarm History
│   └── Temperature Reports
└── Warehouse
    └── Warehouse Operations
    ├── Digital Twin
    ├── Receiving
    ├── Put-Away
    ├── Inventory Locations
    ├── Pallet Monitoring
    ├── Pull-Out / Withdrawal
    ├── Equipment Monitoring
    ├── Safety Monitoring
    └── Warehouse Reports
```

## Cold Storage Monitoring

### 1. Temperature

Monitor each room individually.

- Current temperature in °C
- Target temperature range
- High-temperature warning
- Critical-temperature alarm
- Low-temperature alarm
- Temperature history
- Last sensor update time
- Sensor offline status

Example: `Room 1: -18.0 °C | Target: -18 °C | Last update: 10 seconds ago`

### 2. Humidity

- Current relative humidity
- Target humidity range
- High-humidity alarm
- Low-humidity alarm
- Humidity trend and history

### 3. Cold-Room Equipment

- EKC controller connection status
- Evaporator status
- Compressor status
- Defrost active / completed / failed
- Condenser or fan status, when available from the controller
- Machine-room gateway status

### 4. Cold-Room Doors

- Door open / closed state
- Door-open duration
- Door-open-too-long alarm
- Door opening history

### 5. Alarms and Compliance

- High / low temperature events
- Humidity events
- Door-open events
- Sensor offline events
- Equipment communication loss
- Acknowledged by
- Acknowledged time
- Resolution notes
- Daily, weekly, and monthly compliance reports

## Warehouse Operations Monitoring

### 1. Digital Twin and Locations

- Room, rack, column, level, depth, and pallet position
- Location state: occupied, available, reserved, blocked
- Room occupancy percentage
- Available pallet positions
- Rack / lane capacity
- Live location updates from mobile operations

### 2. Pallets and Inventory

- Pallet ID
- Location ID
- Item name and description
- Quantity and unit
- Production date
- Expiration date
- Date received
- FIFO / FEFO eligibility
- Hold, damaged, quarantined, or blocked status

### 3. Warehouse Work

- Receiving progress
- Put-away task status
- Withdrawal / pull-out request status
- Picked quantity versus requested quantity
- Print status for SR and WR documents
- Operator and time audit trail

### 4. Equipment and Safety

- Forklift status, if equipment tracking is later added
- Battery charging area status, if sensors are added
- Emergency equipment inspection status
- Power outage / backup generator status, if sensors are added
- Machine-room gateway online status

## Data Logger Architecture

```text
Cold Room Sensor / EKC Controller
        ↓
Machine Room Hub / Data Logger Gateway
        ↓
FROST WMS Warehouse Monitoring
        ├── Web Dashboard
        ├── Mobile Operations App
        ├── Digital Twin
        ├── Alerts
        └── Compliance Reports
```

## Future Backend Records

| Record | Purpose |
|---|---|
| Warehouse | Warehouse master data |
| Cold room | Room, target range, capacity, status |
| Sensor device | EKC / probe / gateway identity and connection state |
| Sensor reading | Timestamped temperature, humidity, and equipment values |
| Monitoring alert | Warning, critical, offline, acknowledged, resolved |
| Door event | Door state and duration |
| Equipment event | Defrost, evaporator, compressor, or gateway event |
| Pallet location | Digital Twin and physical warehouse location state |
| Inventory movement | Receiving, put-away, withdrawal, correction, and audit record |

## First Implementation Priority

1. Warehouse and cold-room master setup
2. Machine-room gateway and temperature readings
3. Live temperature dashboard
4. Temperature alarms and phone notifications
5. Temperature history and compliance reports
6. Link temperature state to the Digital Twin
7. Add humidity, doors, and equipment signals
