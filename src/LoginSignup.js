import React, { Component } from "react";

class LoginSignup extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLogin: true,
      email: "",
      password: "",
    };
  }

  handleChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  toggleMode = () => {
    this.setState((prevState) => ({ isLogin: !prevState.isLogin }));
  };

  handleSubmit = (e) => {
    e.preventDefault();
    const { email, password, isLogin } = this.state;

    // Hardcoded user credentials
    const correctEmail = "user";
    const correctPassword = "1234";

    if (email === correctEmail && password === correctPassword) {
      this.props.onLogin(); // trigger parent login state
    } else {
      alert("Invalid credentials. Please try again.");
    }
  };

  render() {
    const { isLogin, email, password } = this.state;

    return (
      <div className="auth-box">
        <h2>{isLogin ? "Login" : "Sign Up"}</h2>
        <form onSubmit={this.handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={email}
            onChange={this.handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={password}
            onChange={this.handleChange}
            required
          />
          <button type="submit" className="btn">
            {isLogin ? "Login" : "Sign Up"}
          </button>
        </form>
        <div className="toggle-link">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button onClick={this.toggleMode} className="link-btn">
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </div>
      </div>
    );
  }
}

export default LoginSignup;
