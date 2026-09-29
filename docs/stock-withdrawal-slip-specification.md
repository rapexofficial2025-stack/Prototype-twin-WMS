# FROST WMS — Stock Withdrawal Slip Specification

## Purpose

Replace the current Stock Withdrawal Slip entry process without losing the fields warehouse staff already use. The primary improvement is eliminating repeated one-line data entry and preventing lost drafts.

## Existing Screen Fields — Must Be Retained

### Customer and document header

| Existing field | FROST WMS behavior |
|---|---|
| Customer No. | Replaced by **Customer ID**. Select from registered customers using a searchable dropdown. No scrolling through a long list. |
| Customer Name | Linked to Customer ID. Selecting an ID fills the customer/company name. Searching/selecting a name fills the Customer ID. |
| Contact Person | Manual input. |
| Reference No. | Manual input. |
| No. | Retain as manual input until its exact current business meaning is confirmed. |
| Status | Retain. Default value may be `Open`. |
| Date / Time From | Retain. |
| Date / Time To | Retain. |
| Plate No. | Retain. |
| Charge OT / Facility | Retain. |

### Withdrawal line fields

Every field currently visible in the withdrawal grid must be retained:

| Field |
|---|
| Batch |
| Tag No. |
| Location |
| Item Name |
| No. Packing |
| Quantity |
| Packing |
| Avg. Weight |
| Weight |
| Prd Date |
| Exp Date |
| Remarks |
| Rec Date |

### Slip footer and controls

| Existing control / total | FROST WMS requirement |
|---|---|
| Select Stocks | Retain. This becomes the primary fast way to add stock lines. |
| Add | Retain as the final confirmation action. |
| Reset | Retain, but require confirmation if there are edits. |
| Save As Draft | Retain and strengthen with automatic draft saving. |
| First / Find / Last | Retain as document navigation and search behavior. |
| Remarks | Retain as slip-level remarks. |
| Total Pallets | Retain and calculate automatically. |
| Total Quantity | Retain and calculate automatically. |
| Total Weight | Retain and calculate automatically. |

## Current Pain Point

The current workflow requires staff to:

```text
Type one stock line
→ click the small Add button
→ type the next stock line again
→ click Add again
→ repeat for every item
```

If the staff member returns, resets, or exits before using Save As Draft, manually typed work may be lost.

## FROST WMS Replacement Behavior

### Customer selection

```text
Search customer ID or customer/company name
→ select the registered customer
→ Customer ID and Customer Name populate together
→ staff manually enters Contact Person, Reference No., and remaining header fields
```

### Fast stock selection

```text
Click Select Stocks
→ select multiple available stock / pallet lines in one screen
→ chosen lines are added to the withdrawal slip together
→ quantities, weights, and totals calculate automatically
```

The staff must not need to retype one full line for every selected item.

### Live withdrawal updates

The Withdrawal Slip must update while warehouse work is happening.

```text
Office creates a WR draft
→ warehouse worker receives / opens the task on mobile
→ worker confirms a pallet or entered quantity
→ WR line updates automatically on the web screen
→ Total Pallets, Total Quantity, and Total Weight recalculate automatically
→ supervisor sees the same live WR without manually refreshing or retyping
```

The live document must show a clear state for each line:

| State | Meaning |
|---|---|
| Requested | Included in the WR but not yet started |
| Assigned | Worker / task has been assigned |
| Picking | Worker is currently pulling the stock |
| Confirmed | Pallet or quantity is confirmed by warehouse staff |
| Partial | Only part of the requested quantity has been completed |
| Completed | Full requested quantity has been completed |
| Exception | Stock is unavailable, damaged, blocked, or requires review |

The WR totals shown at the bottom are always calculated from confirmed and active line data:

```text
Total Pallets
Total Quantity
Total Weight
```

### Mobile checker confirmation

The warehouse checker completes a withdrawal by scanning the physical pallet QR code at its location.

Example location:

```text
RM1-CO1-LA-D1
```

```text
Checker opens assigned WR task on phone
→ phone already shows the requested pallet / quantity
→ checker scans the pallet QR code
→ system verifies the scanned pallet and expected location
→ checker taps Confirm Complete
→ pallet line changes to Completed
→ quantity, weight, and pallet totals update in the live WR
→ Digital Twin marks the pallet location as removed / available
→ system records checker, timestamp, and scanned pallet ID
```

If the scanned pallet does not match the assigned WR line, the phone must show an exception and require supervisor review before the WR can be completed.

### Mandatory scan control

The checker cannot use a normal manual **Complete** action for a pallet line.

```text
No verified QR scan
→ no completed pallet line
→ no completed WR
```

This creates accountability for every pulled pallet. A pallet that is physically removed but not scanned remains visible as outstanding on the WR.

Only an explicit supervisor exception may override a failed or unreadable QR scan. The system must record the reason, supervisor, date, and time of that override.

### Two-step physical-pick verification

A source-location scan alone does not prove that the pallet has physically left the rack. The withdrawal process therefore uses two scan events:

```text
1. Scan source pallet QR at its rack location
   → validate pallet ID and stored location
   → status: Picking
   → Digital Twin: show pallet as “in pick”
   → source location is NOT yet shown as available

2. Scan pallet at the withdrawal staging / loading point
   → status: Completed
   → pallet is removed from the room inventory
   → Digital Twin: source location becomes available
   → WR totals update as completed
```

This prevents a false empty location when a checker scans the correct QR but does not physically pull the pallet. Until the second staging/loading scan is completed, the pallet remains traceable as `Picking`, not removed.

### Task acceptance and scanner access

The mobile scanner is not available for random warehouse scanning.

```text
Checker opens mobile operations
→ sees assigned / available withdrawal tasks
→ selects one WR or pick task
→ taps Accept Task
→ system assigns the checker to that task
→ scanner unlocks only for the pallet locations in that accepted task
```

This follows the same control pattern as a delivery rider accepting an order:

```text
Rider selects an order
→ Rider accepts the order
→ Rider can process that order

Checker selects a WR pick task
→ Checker accepts the task
→ Checker can scan only the expected pallet QR codes
```

The accepted task records:

- Checker identity
- WR number
- Assigned pallet locations
- Accepted date and time
- Source scan date and time
- Loading/staging scan date and time
- Completion or exception status

### Truck and dock handoff

The Logistics Coordinator controls the truck and dock event connected to a Withdrawal Slip.

```text
Coordinator selects WR
→ selects Truck / Plate No. (example: Truck 1234)
→ assigns Dock 4
→ checker phone displays: “Truck 1234 · Dock 4 · Waiting”
→ coordinator confirms the truck is docked / starts the dock session
→ actual dock start time is recorded
→ checker phone updates live and the assigned work can begin
```

The checker does not need to guess the truck or dock. The mobile task always displays the live assigned truck, dock, and timing.

### Live withdrawal and dock states

| State | Meaning |
|---|---|
| Pending | WR exists; truck and dock are not yet assigned |
| Waiting | Truck and dock are assigned; checker waits for dock start |
| Docked | Coordinator confirms the truck is at the assigned dock |
| Picking | Checker accepted the task and is pulling verified pallets |
| Loading | Pulled pallets are being scanned at the truck / loading point |
| Completed | All required pallets are verified and loaded |
| Exception | Missing pallet, wrong scan, damaged stock, or delay requires review |

### Manager live monitoring

The live WMS dashboard can show for every active WR:

```text
WR Number
Customer
Truck / Plate No.
Dock Number
Current Status
Checker
Dock Start Time
Elapsed Dock Time
Pallets Requested / Picked / Loaded
Quantity and Weight Progress
Exceptions
```

This gives management a live view of what is happening in the storage and loading area without waiting for paper updates.

### Checker mobile task screen

The checker account is registered on the assigned phone. Once a checker accepts a task, the phone displays a clear task summary.

Example:

```text
CHECKER: Kristine Lune
TRUCK: 1234
DOCK: 4
STATUS: Docked / Picking
START TIME: 08:15
ESTIMATED PALLETS: 28
TOTAL KGS: 12,450 kg
CLIENT: [Customer / Company Name]
PRODUCTS: [Product summary]
```

The task screen also shows live progress:

```text
1 / 28 pallets complete
27 pallets remaining
```

### Scan transaction log

Every scan adds an immutable transaction row below the task summary.

| Time | Pallet ID | Location | Product | Quantity | Weight | Result |
|---|---|---|---|---:|---:|---|
| 08:18 | PLT-0001 | RM1-CO1-LA-D1 | Frozen Product | 100 | 450 kg | Source verified |
| 08:24 | PLT-0001 | Dock 4 / Truck 1234 | Frozen Product | 100 | 450 kg | Loaded |

After every valid scan, the system updates:

```text
Completed Pallets
Remaining Pallets
Completed Quantity
Completed Weight
WR status
Digital Twin pallet state
```

### Mobile dock board and transaction-log controls

The checker can minimize the scan transaction log to keep the phone screen clear. The checker can then open a live dock board showing other active dock tasks.

```text
My Active Task
→ Transaction Log [expand / minimize]
→ Dock Board
   ├─ Dock 1 · Pending
   ├─ Dock 2 · Ongoing · Checker assigned
   ├─ Dock 4 · Ongoing · My task
   └─ Dock 5 · Completed
```

The mobile dock board shows operational status only:

- Dock number
- Truck / plate number
- Status: Pending, Ongoing, or Completed
- Assigned checker
- Elapsed time
- Pallet progress

### Parent system and child mobile client

The PC / web WMS is the **parent** system of record. The checker phone is a **child** operational client.

```text
Parent: Web WMS / backend database
├─ Owns Withdrawal Slips
├─ Owns pallet and inventory records
├─ Owns scan transactions and dock events
├─ Owns completed history and audit reports
└─ Remains the permanent source of truth

Child: Checker mobile app
├─ Receives assigned active tasks
├─ Sends accepted scans and confirmations to the parent
├─ Shows live data supplied by the parent
└─ Does not own or permanently store operational history
```

After 24 hours, a completed task is removed from the normal active mobile task list and cached task data is cleared from the phone. It is not deleted from the parent system.

If the checker opens **Completed History** on the phone, the app requests the history from the parent Web WMS and displays it as **view only**. The history remains owned by the parent system, like a product master record with its variants.

### Draft protection

```text
Create or edit withdrawal slip
→ system auto-saves changes as a draft
→ display “Saved” / “Saving” status
→ user can safely return later
→ Reset or leaving an unsaved new slip requires confirmation
```

## Pending Process Review

Before implementation, inspect the old-system screen opened by **Select Stocks** to confirm:

1. How stock is filtered: item, batch, tag number, location, expiry date, or another rule.
2. Whether staff select full pallets, partial quantity, or both.
3. What `No.` means in the current slip header.
4. What `Charge OT / Facility` controls.
5. What Add does compared with Save As Draft and final completion.
