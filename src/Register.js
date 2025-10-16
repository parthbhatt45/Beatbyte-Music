import React, { useState } from "react";

function Register({ onRegister }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            const res = await fetch("http://localhost:5000/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });
            const data = await res.json();
            if (res.ok && data.message) {
                setMessage("Registered! You can now log in.");
                if (onRegister) onRegister();
            } else {
                setMessage(data.message || "Registration failed");
            }
        } catch (err) {
            setMessage("Server error: Could not register");
        }
    }

    return (
        <div className="register-form">
            <h2>Register</h2>
            <form onSubmit={handleSubmit}>
                <input type="text" value={name} placeholder="Name" onChange={e => setName(e.target.value)} required />
                <input type="email" value={email} placeholder="Email" onChange={e => setEmail(e.target.value)} required />
                <input type="password" value={password} placeholder="Password" onChange={e => setPassword(e.target.value)} required />
                <button type="submit">Register</button>
            </form>
            {message && <p>{message}</p>}
        </div>
    );
}

export default Register;
