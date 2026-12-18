# API Integration Checklist

## Configuration

- [x] API base URL uses `EXPO_PUBLIC_API_URL`.
- [x] Local phone testing uses `http://10.235.102.48:5000`.
- [x] Physical-device users can set their computer LAN IP in `.env`.
- [x] Axios sends JSON requests with a 10-second timeout.
- [x] Native React Native requests do not require CORS configuration.
- [x] No authentication header is sent because the backend has no auth.

## Authentication

- [x] Verified that the backend has no login, registration, logout, token, or auth middleware.
- [x] Login screen shows authentication unavailable.
- [x] No fake credentials or fake token are created.
- [x] No password is persisted.
- [x] Backend public API mode is represented by `AuthContext`.

## Dashboard

- [x] `GET /customers` loads total customers.
- [x] `GET /orders` loads total orders and status totals.
- [x] `GET /orders/summary/daily?date=YYYY-MM-DD` loads daily revenue.
- [x] Recent orders come from `GET /orders`.
- [x] Pull-to-refresh reloads dashboard data.
- [x] Processing and payment totals are marked unavailable.
- [x] Record-payment action is disabled.

## Customers

- [x] `GET /customers` displays all customers.
- [x] `GET /customers/search?name=...` searches by name.
- [x] `GET /customers/search?phone=...` searches by phone.
- [x] `GET /customers/:id` loads customer details.
- [x] `POST /customers` registers a customer.
- [x] `PUT /customers/:id` edits a customer.
- [x] `DELETE /customers/:id` deletes a customer where supported.
- [x] `GET /orders/customer/:customerId` loads order history.
- [x] Screens refresh after create, edit, and delete.
- [x] Form validation matches backend field rules.

## Orders

- [x] `GET /orders` displays all orders.
- [x] Search by order ID and customer name is performed on returned API data.
- [x] `GET /orders` supports status filtering through the existing API.
- [x] Date filtering is performed on returned `order_date` values.
- [x] `GET /orders/:id` loads order details.
- [x] `POST /orders` creates an order.
- [x] `PUT /orders/:id` edits supported order fields.
- [x] `DELETE /orders/:id` deletes an order where supported.
- [x] `GET /orders/customer/:customerId` loads customer order history.
- [x] Create/edit/delete flows refresh or navigate appropriately.

## Order Status

- [x] `GET /orders/:id` loads current status.
- [x] `PATCH /orders/:id/status` updates status.
- [x] Only `pending`, `completed`, and `canceled` are shown.
- [x] Completed and canceled changes require confirmation.
- [x] Order information is fetched again after update.
- [x] Status-history display is marked unavailable because no history endpoint exists.

## Payments

- [x] Verified that no payment route, controller, table, or model exists.
- [x] Payment screen explicitly reports unavailable functionality.
- [x] No fake payment API call or frontend payment calculation exists.

## Reports

- [x] `GET /orders/summary/daily?date=YYYY-MM-DD` loads daily report data.
- [x] `GET /orders/summary/monthly?month=YYYY-MM` loads monthly report data.
- [x] Daily/monthly revenue and status totals come from API responses.
- [x] Weekly reports are marked unavailable.
- [x] Customer statistics are marked unavailable.
- [x] Outstanding payments are marked unavailable.

## Common UI Behavior

- [x] Loading indicators are shown for API requests.
- [x] API error messages are displayed.
- [x] Empty results are shown without fake rows.
- [x] Pull-to-refresh is available on list screens.
- [x] Successful operations refresh or navigate to updated data.
- [x] No permanent mock data remains.
