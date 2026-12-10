
from decimal import Decimal
from flask_cors import CORS
from flask import Flask, jsonify, request
from database import get_db_connection

app = Flask(__name__)
CORS(app)


@app.route("/")
def home():
    return jsonify({
        "message": "Inventory and Order Management API is running"
    })


@app.route("/health")
def health():
    return jsonify({
        "status": "healthy"
    })


@app.route("/products", methods=["GET"])
def get_products():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT * FROM products")
            products = cursor.fetchall()

        return jsonify(products)

    finally:
        connection.close()


@app.route("/products", methods=["POST"])
def add_product():
    data = request.get_json()

    name = data.get("name")
    description = data.get("description")
    price = data.get("price")
    stock_quantity = data.get("stock_quantity", 0)

    if not name or price is None:
        return jsonify({"error": "Name and price are required"}), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            sql = """
                INSERT INTO products (name, description, price, stock_quantity)
                VALUES (%s, %s, %s, %s)
            """
            cursor.execute(sql, (name, description, price, stock_quantity))

        connection.commit()

        return jsonify({
            "message": "Product added successfully"
        }), 201

    finally:
        connection.close()


@app.route("/products/<int:product_id>", methods=["PUT"])
def update_product(product_id):
    data = request.get_json()

    if not data:
        return jsonify({"error": "JSON data is required"}), 400

    name = data.get("name")
    description = data.get("description")
    price = data.get("price")
    stock_quantity = data.get("stock_quantity")

    if not name or price is None or stock_quantity is None:
        return jsonify({
            "error": "Name, price and stock quantity are required"
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            sql = """
                UPDATE products
                SET name = %s,
                    description = %s,
                    price = %s,
                    stock_quantity = %s
                WHERE id = %s
            """

            cursor.execute(
                sql,
                (name, description, price, stock_quantity, product_id)
            )

            if cursor.rowcount == 0:
                return jsonify({"error": "Product not found"}), 404

        connection.commit()

        return jsonify({
            "message": "Product updated successfully"
        })

    finally:
        connection.close()
@app.route("/products/<int:product_id>", methods=["DELETE"])
def delete_product(product_id):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                "DELETE FROM products WHERE id = %s",
                (product_id,)
            )

            if cursor.rowcount == 0:
                return jsonify({"error": "Product not found"}), 404

        connection.commit()

        return jsonify({
            "message": "Product deleted successfully"
        })

    finally:
        connection.close()
@app.route("/orders", methods=["POST"])
def create_order():
    data = request.get_json()

    if not data:
        return jsonify({"error": "JSON data is required"}), 400

    customer_name = data.get("customer_name")
    items = data.get("items")

    if not isinstance(customer_name, str) or not customer_name.strip():
        return jsonify({"error": "Customer name is required"}), 400

    if not isinstance(items, list) or not items:
        return jsonify({"error": "Order must contain at least one item"}), 400

    for item in items:
        if not isinstance(item, dict):
            return jsonify({"error": "Each item must be an object"}), 400

        product_id = item.get("product_id")
        quantity = item.get("quantity")

        if (
            not isinstance(product_id, int)
            or isinstance(product_id, bool)
            or product_id <= 0
            or not isinstance(quantity, int)
            or isinstance(quantity, bool)
            or quantity <= 0
        ):
            return jsonify({
                "error": "Each item needs a valid product ID and positive quantity"
            }), 400

    connection = get_db_connection()

    try:
        connection.begin()
        total_amount = Decimal("0.00")
        order_products = []

        with connection.cursor() as cursor:

            for item in items:
                product_id = item["product_id"]
                quantity = item["quantity"]

                cursor.execute(
                    """
                    SELECT id, price, stock_quantity
                    FROM products
                    WHERE id = %s
                    FOR UPDATE
                    """,
                    (product_id,)
                )

                product = cursor.fetchone()

                if not product:
                    connection.rollback()
                    return jsonify({"error": "Product not found"}), 404

                if product["stock_quantity"] < quantity:
                    connection.rollback()
                    return jsonify({
                        "error": f"Insufficient stock for product {product_id}"
                    }), 400

                unit_price = product["price"]
                total_amount += unit_price * quantity

                order_products.append({
                    "product_id": product_id,
                    "quantity": quantity,
                    "unit_price": unit_price
                })

                cursor.execute(
                    """
                    UPDATE products
                    SET stock_quantity = stock_quantity - %s
                    WHERE id = %s
                    """,
                    (quantity, product_id)
                )

            cursor.execute(
                """
                INSERT INTO orders (customer_name, total_amount)
                VALUES (%s, %s)
                """,
                (customer_name.strip(), total_amount)
            )

            order_id = cursor.lastrowid

            for item in order_products:
                cursor.execute(
                    """
                    INSERT INTO order_items
                    (order_id, product_id, quantity, unit_price)
                    VALUES (%s, %s, %s, %s)
                    """,
                    (
                        order_id,
                        item["product_id"],
                        item["quantity"],
                        item["unit_price"]
                    )
                )

        connection.commit()

        return jsonify({
            "message": "Order created successfully",
            "order_id": order_id,
            "total_amount": str(total_amount)
        }), 201

    except Exception:
        connection.rollback()
        app.logger.exception("Order creation failed")
        return jsonify({"error": "Could not create order"}), 500

    finally:
        connection.close()
@app.route("/orders", methods=["GET"])
def get_orders():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT
                    o.id AS order_id,
                    o.customer_name,
                    o.status,
                    o.total_amount,
                    o.created_at,
                    oi.product_id,
                    p.name AS product_name,
                    oi.quantity,
                    oi.unit_price
                FROM orders o
                JOIN order_items oi ON o.id = oi.order_id
                JOIN products p ON oi.product_id = p.id
                ORDER BY o.created_at DESC
            """)

            orders = cursor.fetchall()

        return jsonify(orders), 200

    except Exception:
        app.logger.exception("Could not retrieve orders")
        return jsonify({"error": "Could not retrieve orders"}), 500

    finally:
        connection.close()
@app.route("/orders/<int:order_id>/status", methods=["PUT"])
def update_order_status(order_id):
    data = request.get_json()
    status = data.get("status")

    allowed_statuses = ["Pending", "Processing", "Shipped", "Delivered"]

    if status not in allowed_statuses:
        return jsonify({"error": "Invalid order status"}), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                "UPDATE orders SET status = %s WHERE id = %s",
                (status, order_id)
            )

            if cursor.rowcount == 0:
                return jsonify({"error": "Order not found"}), 404

        connection.commit()
        return jsonify({"message": "Order status updated successfully"}), 200

    except Exception:
        connection.rollback()
        app.logger.exception("Could not update order status")
        return jsonify({"error": "Could not update order status"}), 500

    finally:
        connection.close()
if __name__ == "__main__":

    app.run(host="0.0.0.0", port=5000, debug=True)
