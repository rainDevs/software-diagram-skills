# Corner Shop Orders (sample app)

A small web app a corner shop uses to take and track customer orders. This is a sample project
for the diagram skills; it is not meant to be run.

## How it is deployed

- One PC in the shop is the server. It runs Docker (Windows 11 + Docker Desktop) with two
  containers: the Node.js app and MySQL 8.
- Staff use their own phones on the shop Wi-Fi to take orders and update their status. The phones
  reach the app through the shop's Wi-Fi router.
- The admin works on the server PC itself, in its web browser, at `https://localhost`.
- The app listens on HTTPS port 443 with a self-signed certificate that the staff phones trust.
  MySQL is reachable only from the app container (TCP 3306).
- No internet connection is needed; all browser libraries are bundled.
- Order times come from the server PC's clock.

## Roles

- **Admin**: everything below.
- **Staff**: orders only.

## Modules

| Code | Module | Roles |
|---|---|---|
| OR | Orders | Admin, Staff |
| PR | Products | Admin |
| US | Users | Admin |
