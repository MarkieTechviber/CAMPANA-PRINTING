const directHealthUrl = "http://127.0.0.1:8088/api/health.php";
const proxyLoginUrl = "http://127.0.0.1:5173/api/auth/login.php";

async function read(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`${url} returned non-JSON. First 120 characters: ${text.slice(0, 120)}`);
  }

  return { status: response.status, json };
}

console.log("Checking direct PHP health endpoint...");
const health = await read(directHealthUrl);
console.log("Direct PHP:", health.status, health.json);

console.log("Checking Vite /api proxy endpoint...");
const login = await read(proxyLoginUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "test@example.com", password: "wrong-password" }),
});
console.log("Vite proxy:", login.status, login.json);

console.log("API routing is returning JSON through both direct PHP and Vite proxy.");
