import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
const [editingProductId, setEditingProductId] = useState(null);
const [customerName, setCustomerName] = useState("");
const [selectedProduct, setSelectedProduct] = useState("");
const [orderQuantity, setOrderQuantity] = useState(1);
const [orders, setOrders] = useState([]);
  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);

      if (!response.ok) {
        throw new Error("Could not retrieve products");
      }

      const data = await response.json();
      setProducts(data);
      setError("");
    } catch (err) {
      setError("Unable to connect to the backend. Please check that Flask is running.");
    } finally {
      setLoading(false);
    }
  };
const fetchOrders = async () => {
  try {
    const response = await fetch(`${API_URL}/orders`);
    const data = await response.json();
    setOrders(data);
  } catch (err) {
    console.error("Unable to retrieve orders:", err);
  }
};
useEffect(() => {
  fetchProducts();
  fetchOrders();
}, []);


  const handleAddProduct = async (event) => {
    event.preventDefault();

    try {
const response = await fetch(
  `${API_URL}/products${editingProductId ? `/${editingProductId}` : ""}`,
  {
    method: editingProductId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          stock_quantity: Number(stock),
        }),
      });

      if (!response.ok) {
        throw new Error("Could not add product");
      }

      setName("");
      setDescription("");
      setPrice("");
      setStock("");
setEditingProductId(null);

      await fetchProducts();
      alert("Product added successfully!");
    } catch (err) {
      alert(err.message);
    }
  };
const handleStartEdit = (product) => {
  setName(product.name);
  setDescription(product.description);
  setPrice(product.price);
  setStock(product.stock_quantity);
  setEditingProductId(product.id);
};
const handleDeleteProduct = async (productId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this product?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(`${API_URL}/products/${productId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Could not delete product");
    }

    await fetchProducts();
    alert("Product deleted successfully!");
  } catch (err) {
    alert(err.message);
  }
};
const handleCreateOrder = async (event) => {
  event.preventDefault();

  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer_name: customerName,
        items: [
          {
            product_id: Number(selectedProduct),
            quantity: Number(orderQuantity),
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not create order");
    }

    setCustomerName("");
    setSelectedProduct("");
    setOrderQuantity(1);

    await fetchProducts();
    await fetchOrders();

    alert("Order created successfully!");
  } catch (err) {
    alert(err.message);
  }
};  
const handleUpdateOrderStatus = async (orderId, newStatus) => {
  try {
    const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!response.ok) {
      throw new Error("Could not update order status");
    }

    await fetchOrders();
  } catch (err) {
    alert(err.message);
  }
};
return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Inventory Management</h1>
          <p>Manage your products and stock in one place.</p>
        </div>
      </header>

      <main className="dashboard">
        <section className="summary">
          <div className="summary-card">
            <h3>Total Products</h3>
            <p>{products.length}</p>
          </div>

          <div className="summary-card">
            <h3>Total Units in Stock</h3>
            <p>
              {products.reduce(
                (total, product) => total + Number(product.stock_quantity),
                0
              )}
            </p>
          </div>
        </section>

        <section className="panel">
          <h2>Add New Product</h2>

          <form onSubmit={handleAddProduct} className="product-form">
            <input
              type="text"
              placeholder="Product name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />

            <input
              type="number"
              placeholder="Price"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              min="0.01"
              step="0.01"
              required
            />

            <input
              type="number"
              placeholder="Stock quantity"
              value={stock}
              onChange={(event) => setStock(event.target.value)}
              min="0"
              step="1"
              required
            />
<button type="submit">
  {editingProductId ? "Update Product" : "Add Product"}
</button>
            {editingProductId && (
  <button type="button" onClick={() => {
    setName("");
    setDescription("");
    setPrice("");
    setStock("");
    setEditingProductId(null);
  }}>
    Cancel
  </button>
)}
          </form>
        </section>

        <section className="panel">
<div className="panel">
  <h2>Order Management</h2>

  <form onSubmit={handleCreateOrder} className="product-form">
    <input
      type="text"
      placeholder="Customer Name"
      value={customerName}
      onChange={(e) => setCustomerName(e.target.value)}
      required
    />

    <select
      value={selectedProduct}
      onChange={(e) => setSelectedProduct(e.target.value)}
      required
    >
      <option value="">Select Product</option>
      {products.map((product) => (
        <option key={product.id} value={product.id}>
          {product.name} — Stock: {product.stock_quantity}
        </option>
      ))}
    </select>

    <input
      type="number"
      min="1"
      placeholder="Quantity"
      value={orderQuantity}
      onChange={(e) => setOrderQuantity(e.target.value)}
      required
    />

    <button type="submit">Place Order</button>
  </form>
</div>
<div className="panel">
  <h2>Order History</h2>

  {orders.length === 0 ? (
    <p>No orders have been placed yet.</p>
  ) : (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Product</th>
            <th>Quantity</th>
            <th>Total</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order, index) => (
            <tr key={`${order.order_id}-${order.product_id}-${index}`}>
              <td>{order.order_id}</td>
              <td>{order.customer_name}</td>
              <td>{order.product_name}</td>
              <td>{order.quantity}</td>
              <td>₦{Number(order.total_amount).toLocaleString()}</td>
              <td><select
    value={order.status}
    onChange={(e) =>
      handleUpdateOrderStatus(order.order_id, e.target.value)
    }
  >
    <option value="Pending">Pending</option>
    <option value="Processing">Processing</option>
    <option value="Shipped">Shipped</option>
    <option value="Delivered">Delivered</option>
  </select>

</td>
              <td>{new Date(order.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>          
<h2>Product Inventory</h2>

          {loading && <p>Loading products...</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && products.length === 0 && (
            <p>No products found. Add your first product above.</p>
          )}

          {!loading && products.length > 0 && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Product</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Stock</th>
<th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td>{product.description}</td>
                      <td>₦{Number(product.price).toLocaleString()}</td>
                      <td>{product.stock_quantity}</td>
<td>
<button onClick={() => handleStartEdit(product)}>
  Edit
</button>
 <button onClick={() => handleDeleteProduct(product.id)}>
    Delete
  </button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
