# Assignment 4 - Retail Store API

## Run the project

1. Create a MySQL database user (for example, `root`) and update the database values in `.env`.
2. Copy `.env.example` to `.env`.
3. Install packages: `npm install`
4. Start the server: `npm start`

The server automatically creates the `retail_store` database and its three tables.

## Main endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST/GET | `/products` | Create or list products |
| GET/PUT/DELETE | `/products/:id` | Get, edit, or delete product |
| POST/GET | `/suppliers` | Create or list suppliers |
| PUT/DELETE | `/suppliers/:id` | Edit or delete supplier |
| POST/GET | `/sales` | Record or list sales |
| GET | `/sales/product/:productId` | Sales for one product |
| POST | `/seed` | Insert FreshFoods, Milk, Bread, Eggs and Milk sale |
| PUT | `/assignment/bread-price` | Make Bread price 25.00 |
| DELETE | `/assignment/eggs` | Delete Eggs |
| GET | `/reports/total-sold` | Total quantity sold per product |
| GET | `/reports/highest-stock` | Product with highest stock |
| GET | `/reports/suppliers-starting-f` | Suppliers whose name starts with F |
| GET | `/reports/never-sold` | Products with no sales |
| GET | `/reports/all-sales` | Product name, quantity and date for every sale |

The schema-changing endpoints are under `/admin`. The MySQL privileges script is `permissions.sql`.

Part 1 and Part 2 are in the `docs` folder. The bonus answer is in `bonus.txt`.
