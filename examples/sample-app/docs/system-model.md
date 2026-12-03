# System model: Corner Shop Orders

Generated from the project's code on 2026-12-02. Review and correct it before drawing diagrams.

## 1. System

Corner Shop Orders is a small web app a corner shop uses to take and track customer orders. Staff
take orders and update their status; the admin also manages products and users. (README.md)

## 2. Roles and outside systems

| Name | Kind | What it may do (summary) | Source |
|---|---|---|---|
| Admin | role | Sign in; open Orders, Products and Users | src/middleware/requireRole.js:3, src/routes/orders.js:5, src/routes/products.js:5, src/routes/users.js:6 |
| Staff | role | Sign in; open Orders only | src/routes/orders.js:5 |

No outside systems: the app calls no payment, email or other external service (no such code in
src/ or package.json).

## 3. Permissions

| Module (code) | Admin | Staff |
|---|---|---|
| OR Orders | yes | yes |
| PR Products | yes | no |
| US Users | yes | no |

Source: src/routes/orders.js:5, src/routes/products.js:5, src/routes/users.js:6. A role that is not
allowed sees "You are not allowed to open this page" (src/middleware/requireRole.js:5).

## 4. Modules

### OR - Orders (roles: Admin, Staff)

- **List orders**: no inputs; reads `orders` joined with `customers`, newest first; shows the
  order list. Source: src/routes/orders.js:8-11.
- **Create order**: inputs customer, items (product, quantity); checks in order: customer chosen
  ("Select a customer"), at least one item ("Add at least one item"), each quantity at least 1
  ("Quantity must be at least 1"), customer exists ("Customer not found"), each product exists and
  is not archived ("Product not available"); reads `customers`, `products`; writes `orders`
  (status `new`, created by the signed-in user) and `order_items` (price copied from the
  product); then shows the order list. Source: src/routes/orders.js:14-27.
- **Update order status**: inputs order, new status (new, preparing, ready, done); check status is
  one of those ("Invalid status"); writes `orders` (status). Source: src/routes/orders.js:30-34.

### PR - Products (roles: Admin)

- **List products**: reads `products` by name. Source: src/routes/products.js:7-10.
- **Add product**: inputs name, price; checks name given ("Name is required"), price above 0
  ("Price must be greater than 0"); writes `products`. Source: src/routes/products.js:12-18.
- **Edit product**: inputs name, price; check price above 0 ("Price must be greater than 0");
  writes `products`. Source: src/routes/products.js:20-25.
- **Archive product**: writes `products` (archived = 1). Source: src/routes/products.js:27-30.

### US - Users (roles: Admin)

- **List users**: reads `users` by name. Source: src/routes/users.js:8-11.
- **Add user**: inputs name, username, password, role; checks all fields given ("All fields are
  required"), role is admin or staff ("Invalid role"), username not taken ("Username already
  taken"); reads `users`; writes `users` (password stored as a bcrypt hash). Source:
  src/routes/users.js:13-22.
- **Delete user**: input user; checks not the signed-in user's own account ("You cannot delete
  your own account"), not the last admin ("Cannot delete the last admin"); reads `users`; writes
  `users` (row deleted). Source: src/routes/users.js:24-31.

## 5. Sign-in rules

- Sign-in with username and password; wrong credentials show "Invalid credentials".
  Source: src/routes/auth.js:21.
- Lockout: 5 failed sign-ins within 15 minutes lock the account; it shows "Account locked. Try
  again in 15 minutes". Source: src/routes/auth.js:6-7, 15-16.
- Session timeout: 30 minutes. Source: src/routes/auth.js:8, 23.
- After sign-in the session holds the user's id, name and role, and a dashboard shows the number of
  open orders (status not done). Source: src/routes/auth.js:22, 24.
- Logout destroys the session. Source: src/routes/auth.js:28.

## 6. Data stores

| ID | Table(s) | Notes | Source |
|---|---|---|---|
| D1 | `users` | | db/migrations/001_init.sql:1-7 |
| D2 | `products` | | db/migrations/001_init.sql:8-13 |
| D3 | `customers` | read only: no code adds or edits customers | db/migrations/001_init.sql:14-18 |
| D4 | `orders`, `order_items` | order items are always used with their order; deleting an order removes its items (ON DELETE CASCADE) | db/migrations/001_init.sql:19-36 |

Left out of diagrams (technical tables): `sessions`, `login_attempts`.

## 7. Deployment

- Stack: Node.js app (Express, express-session, bcrypt, mysql2) and MySQL 8, each in a Docker
  container. Source: package.json, docker-compose.yml.
- Ports and protocols: app on HTTPS port 443; MySQL on TCP 3306, exposed only to the app
  container. Source: docker-compose.yml:4-5, 20-21.
- TLS: certificate and key mounted from `./certs` (`shop.crt`, `shop.key`). Source:
  docker-compose.yml:10-13. The README says staff phones trust the self-signed certificate.
- Storage: MySQL data in the Docker volume `dbdata`. No upload or backup folders.
- Internet needed? No; all browser libraries are bundled (README.md).
- Hardware a feature needs: none.
- Clock the system trusts: the server PC's clock (README.md); order times use `CURRENT_TIMESTAMP`
  (db/migrations/001_init.sql:24).

## 8. Physical setup

From the README, confirmed by the user's answers for this sample:

- One shop PC (Windows 11, Docker Desktop) is the server and runs the app and MySQL containers.
- Staff use their own phones on the shop Wi-Fi; the phones reach the server through the shop's
  Wi-Fi router.
- The admin uses the server PC's own web browser at `https://localhost`.

## 9. Open questions

- How many staff phones are in use? (Drawn as "x n" in the deployment diagram.)
- No code creates customers (`customers` is only read). Is there another way they are added?
