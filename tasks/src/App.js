import React from "react";
import {
  configureStore,
  createSlice,
  createEntityAdapter,
  createSelector,
} from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";

/* =========================
   Task 1: auth + profile
========================= */
const authSlice = createSlice({
  name: "auth",
  initialState: { isLoggedIn: false },
  reducers: {
    login: (state) => {
      state.isLoggedIn = true;
    },
    logout: (state) => {
      state.isLoggedIn = false;
    },
  },
});

const profileSlice = createSlice({
  name: "profile",
  initialState: { name: "", email: "" },
  reducers: {
    setProfile: (state, action) => {
      state.name = action.payload.name;
      state.email = action.payload.email;
    },
    clearProfile: (state) => {
      state.name = "";
      state.email = "";
    },
  },
});

/* =========================
   Task 3: settings
========================= */
const settingsSlice = createSlice({
  name: "settings",
  initialState: { theme: "light", language: "en" },
  reducers: {
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
  },
});

/* =========================
   Section 2: Entity Adapter
========================= */
const productsAdapter = createEntityAdapter({
  sortComparer: (a, b) => a.title.localeCompare(b.title),
});

const productsSlice = createSlice({
  name: "products",
  initialState: productsAdapter.getInitialState(),
  reducers: {
    addProduct: productsAdapter.addOne,
    removeProduct: productsAdapter.removeOne,
    updateProduct: productsAdapter.updateOne,
  },
});

/* =========================
   Selectors
========================= */
const productSelectors = productsAdapter.getSelectors(
  (state) => state.products
);

const selectExpensiveProducts = createSelector(
  [productSelectors.selectAll],
  (products) => {
    console.log("Recomputing expensive products...");
    return products.filter((p) => p.price > 1000);
  }
);

const selectTotalValue = createSelector(
  [productSelectors.selectAll],
  (products) => {
    console.log("Recomputing total value...");
    return products.reduce((sum, p) => sum + p.price, 0);
  }
);

/* =========================
   Middleware
========================= */
const loggerMiddleware = (store) => (next) => (action) => {
  console.log("Action:", action.type);
  console.log("Time:", new Date().toLocaleTimeString());
  const result = next(action);
  console.log("State:", store.getState());
  return result;
};

/* =========================
   Store
========================= */
const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    profile: profileSlice.reducer,
    settings: settingsSlice.reducer,
    products: productsSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(loggerMiddleware),
});

/* =========================
   Component
========================= */
function AppComponent() {
  const dispatch = useDispatch();

  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const profile = useSelector((state) => state.profile);
  const settings = useSelector((state) => state.settings);
  const products = useSelector(productSelectors.selectAll);
  const expensiveProducts = useSelector(selectExpensiveProducts);
  const totalValue = useSelector(selectTotalValue);

  return (
    <div style={{ padding: 20 }}>
      <h2>Redux Toolkit - All Tasks</h2>

      {/* Auth */}
      <button onClick={() => dispatch(authSlice.actions.login())}>
        Login
      </button>
      <button onClick={() => dispatch(authSlice.actions.logout())}>
        Logout
      </button>

      {isLoggedIn ? (
        <div>
          <h3>Profile</h3>
          <button
            onClick={() =>
              dispatch(
                profileSlice.actions.setProfile({
                  name: "Selva",
                  email: "selva@email.com",
                })
              )
            }
          >
            Set Profile
          </button>
          <p>Name: {profile.name}</p>
          <p>Email: {profile.email}</p>
        </div>
      ) : null}

      {/* Settings */}
      <h3>Settings</h3>
      <button onClick={() => dispatch(settingsSlice.actions.setTheme("dark"))}>
        Dark Theme
      </button>
      <button onClick={() => dispatch(settingsSlice.actions.setLanguage("ta"))}>
        Tamil
      </button>
      <p>Theme: {settings.theme}</p>
      <p>Language: {settings.language}</p>

      {/* Products */}
      <h3>Products</h3>
      <button
        onClick={() =>
          dispatch(
            productsSlice.actions.addProduct({
              id: crypto.randomUUID(), // ✅ FIXED
              title: "Laptop",
              price: 50000,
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
                dispatch(
                  productsSlice.actions.updateProduct({
                    id: p.id,
                    changes: { price: p.price + 100 },
                  })
                )
              }
            >
              +100
            </button>
            <button
              onClick={() =>
                dispatch(productsSlice.actions.removeProduct(p.id))
              }
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {/* Expensive */}
      <h3>Expensive Products</h3>
      {expensiveProducts.map((p) => (
        <p key={p.id}>{p.title}</p>
      ))}

      {/* Total */}
      <h3>Total Value: ₹{totalValue}</h3>
    </div>
  );
}

/* =========================
   Test (Task 13)
========================= */
const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    increment: (state) => {
      state.value += 1;
    },
  },
});

console.log(
  counterSlice.reducer({ value: 0 }, counterSlice.actions.increment())
);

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