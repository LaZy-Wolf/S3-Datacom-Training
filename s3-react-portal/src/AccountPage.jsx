import React, { useState } from "react";
import loginPhoto from "./assets/local-business-login.webp";
import registerPhoto from "./assets/training-registration.webp";

export default function AccountPage({ registering, onSubmit, notice }) {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const username = data.get("username").trim();
    if (!username) {
      setError("Enter a username.");
      return;
    }
    setError(onSubmit({
      username, password: data.get("password"),
      email: data.get("email"), address: data.get("address"),
    }));
  }

  return (
    <section className="account-layout" aria-labelledby="account-title">
      <div className="form-panel">
        <div className="form-inner">
          <h1 id="account-title" tabIndex="-1">{registering ? "Create a demo account" : "Welcome back"}</h1>
          <p className="lead">{registering ? "Enter sample details to practise registering." : "Sign in to explore the S3 Datacom Solutions training site."}</p>
          {!registering && notice && !error && <p className="notice" role="status">{notice}</p>}
          <form onSubmit={handleSubmit}>
            <label htmlFor="username">Username</label>
            <input id="username" name="username" required autoComplete="username" placeholder="Enter your username" />
            <label htmlFor="password">Password</label>
            <div className="password-field">
              <input id="password" name="password" type={showPassword ? "text" : "password"} required autoComplete={registering ? "new-password" : "current-password"} placeholder="Enter your password" />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button>
            </div>
            {registering && <>
              <label htmlFor="email">Email</label>
              <input id="email" type="email" name="email" required autoComplete="email" />
              <label htmlFor="address">Address</label>
              <input id="address" name="address" required autoComplete="street-address" />
            </>}
            {error && <p className="error" role="alert">{error}</p>}
            <button className="primary submit" type="submit">{registering ? "Create account" : "Log in"} <span aria-hidden="true">→</span></button>
          </form>
          <p className="switch">{registering ? <>Already registered? <a href="#login">Log in</a></> : <>New to the training site? <a href="#register">Create a demo account</a></>}</p>
          <p className="demo-note">Demo access only. Use sample details.</p>
        </div>
      </div>
      <div className="cover">
        <img src={registering ? registerPhoto : loginPhoto} alt="" />
        <p className="cover-caption">AI for everyday life and local business.</p>
      </div>
    </section>
  );
}
