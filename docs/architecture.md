# iPhone Pre-Booking Architecture

## Components
- Frontend app for product selection and booking
- Node API for booking lifecycle
- Data store for orders, users, and statuses

## Core Flow
1. Create booking request
2. Persist booking + assign queue metadata
3. Admin updates booking status
4. Customer retrieves booking state

## Scale Notes
- Add idempotency for booking creation
- Add queue workers for notifications
- Add inventory reservation consistency checks
