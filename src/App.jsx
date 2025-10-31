import React from "react";
import "./App.css";

function App() {
  return (
    <div className="container mt-5" style={{ maxWidth: "400px" }}>
      <form className="d-flex flex-column gap-3">
        <div>
          <label htmlFor="inputEmail" className="form-label">
            Email
          </label>
          <input
            type="text"
            readOnly
            className="form-control"
            id="inputEmail"
            placeholder="Email"
          />
        </div>

        <div>
          <label htmlFor="inputPassword2" className="form-label">
            Password
          </label>
          <input
            type="password"
            className="form-control"
            id="inputPassword2"
            placeholder="Password"
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Confirm
        </button>
      </form>
    </div>
  );
}

export default App;
