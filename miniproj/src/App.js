import React, { useEffect } from "react";
import {
  configureStore,
  createSlice,
  createEntityAdapter,
  createSelector,
} from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";

/* =========================
   Logger Middleware
========================= */
const loggerMiddleware = (store) => (next) => (action) => {
  console.log("Action:", action.type);
  console.log("Time:", new Date().toLocaleTimeString());
  const result = next(action);
  console.log("State:", store.getState());
  return result;
};

/* =========================
   1. Product Inventory
========================= */
const productAdapter = createEntityAdapter();

const productSlice = createSlice({
  name: "products",
  initialState: productAdapter.getInitialState(),
  reducers: {
    addProduct: productAdapter.addOne,
    removeProduct: productAdapter.removeOne,
    updateProduct: productAdapter.updateOne,
  },
});

const productSelectors = productAdapter.getSelectors(
  (state) => state.products
);

const selectTotalInventory = createSelector(
  [productSelectors.selectAll],
  (products) => products.reduce((sum, p) => sum + p.price, 0)
);

/* =========================
   2. Cart (Persist Simulation)
========================= */
const cartSlice = createSlice({
  name: "cart",
  initialState: JSON.parse(localStorage.getItem("cart")) || [],
  reducers: {
    addToCart: (state, action) => {
      state.push(action.payload);
    },
    removeFromCart: (state, action) => {
      return state.filter((item) => item.id !== action.payload);
    },
  },
});

/* =========================
   3. Expense Tracker
========================= */
const expenseAdapter = createEntityAdapter();

const expenseSlice = createSlice({
  name: "expenses",
  initialState: expenseAdapter.getInitialState(),
  reducers: {
    addExpense: expenseAdapter.addOne,
    removeExpense: expenseAdapter.removeOne,
  },
});

const expenseSelectors = expenseAdapter.getSelectors(
  (state) => state.expenses
);

const selectTotalExpense = createSelector(
  [expenseSelectors.selectAll],
  (expenses) => {
    console.log("Recomputing total expense...");
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }
);

/* =========================
   Store
========================= */
const store = configureStore({
  reducer: {
    products: productSlice.reducer,
    cart: cartSlice.reducer,
    expenses: expenseSlice.reducer,
  },
  middleware: (gDM) => gDM().concat(loggerMiddleware),
});

/* =========================
   Component
========================= */
function AppComponent() {
  const dispatch = useDispatch();

  const products = useSelector(productSelectors.selectAll);
  const totalInventory = useSelector(selectTotalInventory);
  const cart = useSelector((state) => state.cart);
  const expenses = useSelector(expenseSelectors.selectAll);
  const totalExpense = useSelector(selectTotalExpense);

  /* Persist Cart */
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Mini Projects (Redux Toolkit)</h2>

      {/* 1. Product Inventory */}
      <h3>Product Inventory</h3>
      <button
        onClick={() =>
          dispatch(
            productSlice.actions.addProduct({
              id: crypto.randomUUID(),
              title: "Phone",
              price: 20000,
            })
          )
        }
      >
        Add Product
      </button>

      <ul>
        {products.map((p) => (
          <li key={p.id}>
            {p.title} - ₹{p.price}
            <button
              onClick={() =>
                dispatch(productSlice.actions.removeProduct(p.id))
              }
            >
              Delete
            </button>
            <button
              onClick={() =>
                dispatch(
                  productSlice.actions.updateProduct({
                    id: p.id,
                    changes: { price: p.price + 500 },
                  })
                )
              }
            >
              +500
            </button>
            <button
              onClick={() =>
                dispatch(cartSlice.actions.addToCart(p))
              }
            >
              Add to Cart
            </button>
          </li>
        ))}
      </ul>

      <p>Total Inventory Value: ₹{totalInventory}</p>

      {/* 2. Cart */}
      <h3>Cart (Persist)</h3>
      {cart.map((item) => (
        <p key={item.id}>
          {item.title}
          <button
            onClick={() =>
              dispatch(cartSlice.actions.removeFromCart(item.id))
            }
          >
            Remove
          </button>
        </p>
      ))}

      {/* 3. Expense Tracker */}
      <h3>Expense Tracker</h3>
      <button
        onClick={() =>
          dispatch(
            expenseSlice.actions.addExpense({
              id: crypto.randomUUID(),
              title: "Food",
              amount: 500,
            })
          )
        }
      >
        Add Expense
      </button>

      {expenses.map((e) => (
        <p key={e.id}>
          {e.title} - ₹{e.amount}
          <button
            onClick={() =>
              dispatch(expenseSlice.actions.removeExpense(e.id))
            }
          >
            Delete
          </button>
        </p>
      ))}

      <p>Total Expense: ₹{totalExpense}</p>
    </div>
  );
}

/* =========================
   Export
========================= */
export default function App() {
  return (
    <Provider store={store}>
      <AppComponent />
    </Provider>
  );
}